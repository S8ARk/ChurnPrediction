#include "data_loader.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <algorithm>

// Trim from both ends
static inline void trim(std::string &s) {
    s.erase(s.begin(), std::find_if(s.begin(), s.end(), [](unsigned char ch) { return !std::isspace(ch); }));
    s.erase(std::find_if(s.rbegin(), s.rend(), [](unsigned char ch) { return !std::isspace(ch); }).base(), s.end());
}

std::vector<Customer> loadInitialData(const std::string& filepath) {
    std::vector<Customer> customers;
    std::ifstream file(filepath);
    
    if (!file.is_open()) {
        std::cerr << "Error opening file: " << filepath << std::endl;
        return customers;
    }

    std::string line;
    // Skip header
    std::getline(file, line);

    while (std::getline(file, line)) {
        if (line.empty()) continue;

        std::stringstream ss(line);
        std::string token;
        std::vector<std::string> tokens;
        
        while (std::getline(ss, token, ',')) {
            trim(token);
            tokens.push_back(token);
        }
        
        if (tokens.size() < 21) continue;

        Customer c;
        c.customerID = tokens[0];
        c.tenure = std::stoi(tokens[5]);
        c.internetService = tokens[8];
        c.contract = tokens[15];
        c.paymentMethod = tokens[17];
        c.monthlyCharges = std::stod(tokens[18]);
        
        if (tokens[19].empty() || tokens[19] == " ") {
            c.totalCharges = 0.0;
        } else {
            try {
                c.totalCharges = std::stod(tokens[19]);
            } catch (...) {
                c.totalCharges = 0.0;
            }
        }
        
        c.churn = (tokens[20] == "Yes");
        c.tenureNorm = 0.0;
        c.monthlyChargesNorm = 0.0;
        c.totalChargesNorm = 0.0;

        customers.push_back(c);
    }
    return customers;
}
