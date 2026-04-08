#pragma once
#include <vector>
#include <string>
#include <unordered_map>
#include "models/Customer.h"

class CustomerHashTable {
private:
    std::unordered_map<std::string, Customer> table;
public:
    void insert(const Customer& c);
    Customer* find(const std::string& id);   // returns nullptr if not found
    size_t size() const;
    std::vector<Customer> getAllCustomers() const;
};
