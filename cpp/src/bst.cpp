#include "bst.h"

TenureBST::TenureBST() : root(nullptr) {}

TenureBST::~TenureBST() {
    destroyTree(root);
}

void TenureBST::destroyTree(BSTNode* node) {
    if (node) {
        destroyTree(node->left);
        destroyTree(node->right);
        delete node;
    }
}

void TenureBST::insertNode(BSTNode*& node, const Customer& c) {
    if (!node) {
        node = new BSTNode(c.tenure);
        node->customers.push_back(c);
        return;
    }
    if (c.tenure < node->tenure) {
        insertNode(node->left, c);
    } else if (c.tenure > node->tenure) {
        insertNode(node->right, c);
    } else {
        node->customers.push_back(c);
    }
}

void TenureBST::insert(const Customer& c) {
    insertNode(root, c);
}

void TenureBST::rangeQueryNode(BSTNode* node, int lo, int hi, std::vector<Customer>& result) const {
    if (!node) return;
    
    if (node->tenure > lo) {
        rangeQueryNode(node->left, lo, hi, result);
    }
    if (node->tenure >= lo && node->tenure <= hi) {
        for (const auto& customer : node->customers) {
            result.push_back(customer);
        }
    }
    if (node->tenure < hi) {
        rangeQueryNode(node->right, lo, hi, result);
    }
}

std::vector<Customer> TenureBST::rangeQuery(int lo, int hi) const {
    std::vector<Customer> result;
    rangeQueryNode(root, lo, hi, result);
    return result;
}

double TenureBST::churnRateInRange(int lo, int hi) const {
    std::vector<Customer> rangeCusts = rangeQuery(lo, hi);
    if (rangeCusts.empty()) return 0.0;
    
    int churnCount = 0;
    for (const auto& c : rangeCusts) {
        if (c.churn) churnCount++;
    }
    return static_cast<double>(churnCount) / rangeCusts.size();
}
