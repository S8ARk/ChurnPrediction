#pragma once
#include <vector>
#include <functional>
#include "models/Customer.h"

struct NormParams {
    double min;
    double max;
    double mean;
    double stddev;
    double q1;
    double q2;
    double q3;
};

NormParams computeStats(const std::vector<double>& values);
double minMaxNormalize(double val, double min, double max);
std::vector<double> extractField(const std::vector<Customer>& customers,
                                  std::function<double(const Customer&)> getter);
