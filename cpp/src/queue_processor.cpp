#include "queue_processor.h"
#include <stdexcept>

void CustomerQueue::enqueue(const Customer& c) {
    q.push(c);
}

Customer CustomerQueue::dequeue() {
    if (q.empty()) {
        throw std::runtime_error("Queue is empty");
    }
    Customer c = q.front();
    q.pop();
    return c;
}

bool CustomerQueue::isEmpty() const {
    return q.empty();
}

size_t CustomerQueue::size() const {
    return q.size();
}
