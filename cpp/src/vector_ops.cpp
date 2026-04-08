#include "vector_ops.h"
#include <cmath>
#include <algorithm>
#include <numeric>

NormParams computeStats(const std::vector<double>& values) {
    NormParams params = {0, 0, 0, 0, 0, 0, 0};
    if (values.empty()) return params;

    std::vector<double> sorted = values;
    std::sort(sorted.begin(), sorted.end());

    params.min = sorted.front();
    params.max = sorted.back();

    double sum = std::accumulate(values.begin(), values.end(), 0.0);
    params.mean = sum / values.size();

    double sq_sum = std::inner_product(values.begin(), values.end(), values.begin(), 0.0);
    params.stddev = std::sqrt(sq_sum / values.size() - params.mean * params.mean);

    size_t n = sorted.size();
    params.q1 = sorted[n / 4];
    params.q2 = sorted[n / 2];
    params.q3 = sorted[3 * n / 4];

    return params;
}

double minMaxNormalize(double val, double min, double max) {
    if (max - min < 1e-9) return 0.0;
    return (val - min) / (max - min);
}

std::vector<double> extractField(const std::vector<Customer>& customers,
                                  std::function<double(const Customer&)> getter) {
    std::vector<double> res;
    res.reserve(customers.size());
    for (const auto& c : customers) {
        res.push_back(getter(c));
    }
    return res;
}
