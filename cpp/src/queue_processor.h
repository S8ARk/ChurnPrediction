#pragma once
#include <queue>
#include "models/Customer.h"

class CustomerQueue {
private:
    std::queue<Customer> q;
public:
    void enqueue(const Customer& c);
    Customer dequeue();
    bool isEmpty() const;
    size_t size() const;
};
