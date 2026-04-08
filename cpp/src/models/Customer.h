#pragma once
#include <string>

struct Customer {
    std::string customerID;
    int tenure;                    // months as customer
    double monthlyCharges;
    double totalCharges;
    std::string contract;          // "Month-to-month", "One year", "Two year"
    std::string internetService;   // "DSL", "Fiber optic", "No"
    std::string paymentMethod;
    bool churn;                    // true = churned

    // Normalized versions (filled by vector_ops)
    double tenureNorm;
    double monthlyChargesNorm;
    double totalChargesNorm;
};
