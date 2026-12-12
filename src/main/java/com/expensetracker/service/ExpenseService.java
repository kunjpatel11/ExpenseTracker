package com.expensetracker.service;

import com.expensetracker.dto.ExpenseSummaryResponse;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.model.Expense;
import com.expensetracker.repository.ExpenseRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;

    public ExpenseService(ExpenseRepository expenseRepository) {
        this.expenseRepository = expenseRepository;
    }

    public Expense createExpense(Expense expense) {
        return expenseRepository.save(expense);
    }

    public List<Expense> getExpenses(String category, String month) {
        boolean hasCategory = category != null && !category.isBlank() && !"All".equalsIgnoreCase(category);
        boolean hasMonth = month != null && !month.isBlank();

        if (hasCategory && hasMonth) {
            YearMonth ym = YearMonth.parse(month);
            return expenseRepository.findByCategoryIgnoreCaseAndExpenseDateBetweenOrderByExpenseDateDescIdDesc(
                    category.trim(), ym.atDay(1), ym.atEndOfMonth());
        } else if (hasCategory) {
            return expenseRepository.findByCategoryIgnoreCaseOrderByExpenseDateDescIdDesc(category.trim());
        } else if (hasMonth) {
            YearMonth ym = YearMonth.parse(month);
            return expenseRepository.findByExpenseDateBetweenOrderByExpenseDateDescIdDesc(
                    ym.atDay(1), ym.atEndOfMonth());
        }
        return expenseRepository.findAllByOrderByExpenseDateDescIdDesc();
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
    }

    public Expense updateExpense(Long id, Expense updatedExpense) {
        Expense existing = getExpenseById(id);
        existing.setTitle(updatedExpense.getTitle());
        existing.setAmount(updatedExpense.getAmount());
        existing.setCategory(updatedExpense.getCategory());
        existing.setExpenseDate(updatedExpense.getExpenseDate());
        existing.setDescription(updatedExpense.getDescription());
        return expenseRepository.save(existing);
    }

    public void deleteExpense(Long id) {
        Expense existing = getExpenseById(id);
        expenseRepository.delete(existing);
    }

    public ExpenseSummaryResponse getMonthlySummary(String month) {
        YearMonth targetMonth = (month != null && !month.isBlank())
                ? YearMonth.parse(month)
                : YearMonth.now();

        LocalDate start = targetMonth.atDay(1);
        LocalDate end = targetMonth.atEndOfMonth();

        BigDecimal monthlyTotal = expenseRepository.getMonthlyTotal(start, end);
        if (monthlyTotal == null) {
            monthlyTotal = BigDecimal.ZERO;
        }
        BigDecimal overallTotal = expenseRepository.getOverallTotal();
        if (overallTotal == null) {
            overallTotal = BigDecimal.ZERO;
        }
        long monthlyCount = expenseRepository.findByExpenseDateBetweenOrderByExpenseDateDescIdDesc(start, end).size();

        Map<String, BigDecimal> categoryTotals = new LinkedHashMap<>();
        for (Object[] row : expenseRepository.getCategoryTotalsForMonth(start, end)) {
            String cat = (String) row[0];
            BigDecimal sum = row[1] instanceof BigDecimal bd ? bd : new BigDecimal(row[1].toString());
            categoryTotals.put(cat, sum);
        }

        return new ExpenseSummaryResponse(
                targetMonth.toString(),
                monthlyTotal,
                overallTotal,
                monthlyCount,
                categoryTotals
        );
    }
}
