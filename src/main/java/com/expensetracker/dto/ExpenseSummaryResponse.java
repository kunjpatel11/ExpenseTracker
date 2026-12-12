package com.expensetracker.dto;

import java.math.BigDecimal;
import java.util.Map;

public class ExpenseSummaryResponse {

    private String month;
    private BigDecimal monthlyTotal;
    private BigDecimal overallTotal;
    private long monthlyCount;
    private Map<String, BigDecimal> categoryTotals;

    public ExpenseSummaryResponse(String month,
                                  BigDecimal monthlyTotal,
                                  BigDecimal overallTotal,
                                  long monthlyCount,
                                  Map<String, BigDecimal> categoryTotals) {
        this.month = month;
        this.monthlyTotal = monthlyTotal;
        this.overallTotal = overallTotal;
        this.monthlyCount = monthlyCount;
        this.categoryTotals = categoryTotals;
    }

    public String getMonth() {
        return month;
    }

    public BigDecimal getMonthlyTotal() {
        return monthlyTotal;
    }

    public BigDecimal getOverallTotal() {
        return overallTotal;
    }

    public long getMonthlyCount() {
        return monthlyCount;
    }

    public Map<String, BigDecimal> getCategoryTotals() {
        return categoryTotals;
    }
}
