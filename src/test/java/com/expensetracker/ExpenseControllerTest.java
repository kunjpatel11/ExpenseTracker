package com.expensetracker;

import com.expensetracker.model.Expense;
import com.expensetracker.repository.ExpenseRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("h2")
class ExpenseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        expenseRepository.deleteAll();
    }

    @Test
    void shouldCreateViewUpdateAndDeleteExpense() throws Exception {
        Expense newExpense = new Expense(
                "Coffee",
                new BigDecimal("4.50"),
                "Food",
                LocalDate.of(2026, 12, 10),
                "Morning espresso"
        );

        // Create
        String createdJson = mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newExpense)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Coffee"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Expense created = objectMapper.readValue(createdJson, Expense.class);

        // View all
        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].category").value("Food"));

        // Update
        created.setAmount(new BigDecimal("6.00"));
        created.setTitle("Iced Latte");
        mockMvc.perform(put("/api/expenses/{id}", created.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(created)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Iced Latte"))
                .andExpect(jsonPath("$.amount").value(6.00));

        // Delete
        mockMvc.perform(delete("/api/expenses/{id}", created.getId()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void shouldFilterByCategoryAndMonthAndCalculateSummary() throws Exception {
        expenseRepository.save(new Expense("Groceries", new BigDecimal("50.00"), "Food",
                LocalDate.of(2026, 12, 5), "Weekly market"));
        expenseRepository.save(new Expense("Bus Pass", new BigDecimal("25.00"), "Transport",
                LocalDate.of(2026, 12, 6), "Monthly pass"));
        expenseRepository.save(new Expense("Old Dinner", new BigDecimal("40.00"), "Food",
                LocalDate.of(2026, 11, 20), "Previous month"));

        mockMvc.perform(get("/api/expenses")
                        .param("category", "Food")
                        .param("month", "2026-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Groceries"));

        mockMvc.perform(get("/api/expenses/summary")
                        .param("month", "2026-12"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyTotal").value(75.00))
                .andExpect(jsonPath("$.overallTotal").value(115.00))
                .andExpect(jsonPath("$.monthlyCount").value(2))
                .andExpect(jsonPath("$.categoryTotals.Food").value(50.00))
                .andExpect(jsonPath("$.categoryTotals.Transport").value(25.00));
    }
}
