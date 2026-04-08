#pragma once
#include <vector>
#include "models/Customer.h"

struct BSTNode {
    int tenure;
    std::vector<Customer> customers;
    BSTNode* left;
    BSTNode* right;
    BSTNode(int t) : tenure(t), left(nullptr), right(nullptr) {}
};

class TenureBST {
private:
    BSTNode* root;
    void insertNode(BSTNode*& node, const Customer& c);
    void rangeQueryNode(BSTNode* node, int lo, int hi, std::vector<Customer>& result) const;
    void destroyTree(BSTNode* node);

public:
    TenureBST();
    ~TenureBST();

    void insert(const Customer& c);
    std::vector<Customer> rangeQuery(int lo, int hi) const;
    double churnRateInRange(int lo, int hi) const;  // returns 0.0 to 1.0
};
