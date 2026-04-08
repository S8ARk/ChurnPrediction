#include "hash_table.h"

void CustomerHashTable::insert(const Customer& c) {
    table[c.customerID] = c;
}

Customer* CustomerHashTable::find(const std::string& id) {
    auto it = table.find(id);
    if (it != table.end()) {
        return &(it->second);
    }
    return nullptr;
}

size_t CustomerHashTable::size() const {
    return table.size();
}

std::vector<Customer> CustomerHashTable::getAllCustomers() const {
    std::vector<Customer> result;
    result.reserve(table.size());
    for (const auto& pair : table) {
        result.push_back(pair.second);
    }
    return result;
}
