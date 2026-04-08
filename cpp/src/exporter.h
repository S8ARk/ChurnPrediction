#pragma once
#include <string>
#include <vector>
#include "models/Customer.h"
#include "bst.h"
#include "vector_ops.h"

void exportCleanCSV(const std::string& filepath, const std::vector<Customer>& customers);
void exportStatsJSON(const std::string& filepath,
                     const std::vector<Customer>& customers,
                     const TenureBST& bst,
                     const NormParams& tenureStats,
                     const NormParams& monthlyChargeStats,
                     const NormParams& totalChargeStats);
