#include "exporter.h"
#include <fstream>
#include <iostream>

void exportCleanCSV(const std::string& filepath, const std::vector<Customer>& customers) {
    std::ofstream out(filepath);
    if (!out.is_open()) {
        std::cerr << "Could not open " << filepath << " for writing CSV.\n";
        return;
    }

    out << "customerID,tenure,monthlyCharges,totalCharges,tenureNorm,"
        << "monthlyChargesNorm,totalChargesNorm,contract_month_to_month,"
        << "contract_one_year,contract_two_year,internet_dsl,"
        << "internet_fiber,internet_none,churn\n";

    for (const auto& c : customers) {
        int c_m2m = (c.contract == "Month-to-month") ? 1 : 0;
        int c_1y = (c.contract == "One year") ? 1 : 0;
        int c_2y = (c.contract == "Two year") ? 1 : 0;
        
        int i_dsl = (c.internetService == "DSL") ? 1 : 0;
        int i_fib = (c.internetService == "Fiber optic") ? 1 : 0;
        int i_no = (c.internetService == "No") ? 1 : 0;

        out << c.customerID << ","
            << c.tenure << ","
            << c.monthlyCharges << ","
            << c.totalCharges << ","
            << c.tenureNorm << ","
            << c.monthlyChargesNorm << ","
            << c.totalChargesNorm << ","
            << c_m2m << "," << c_1y << "," << c_2y << ","
            << i_dsl << "," << i_fib << "," << i_no << ","
            << (c.churn ? 1 : 0) << "\n";
    }
}

void exportStatsJSON(const std::string& filepath,
                     const std::vector<Customer>& customers,
                     const TenureBST& bst,
                     const NormParams& tenureStats,
                     const NormParams& monthlyChargeStats,
                     const NormParams& totalChargeStats) {
    std::ofstream out(filepath);
    if (!out.is_open()) return;

    int total = customers.size();
    int churned = 0;
    for (const auto& c : customers) {
        if (c.churn) churned++;
    }
    double churnRate = total > 0 ? (double)churned / total : 0;

    auto t1_12 = bst.rangeQuery(1, 12);
    auto t13_24 = bst.rangeQuery(13, 24);
    auto t25_48 = bst.rangeQuery(25, 48);
    auto t49_plus = bst.rangeQuery(49, 1000);

    auto getChurnCount = [](const std::vector<Customer>& vec) {
        int cnt = 0;
        for (auto& c : vec) if (c.churn) cnt++;
        return cnt;
    };

    double q1_churn = 0, q2_churn = 0, q3_churn = 0, q4_churn = 0;
    
    out << "{\n"
        << "  \"normalization\": {\n"
        << "    \"tenure\": {\"min\":" << tenureStats.min << ",\"max\":" << tenureStats.max 
        << ",\"mean\":" << tenureStats.mean << ",\"stddev\":" << tenureStats.stddev << "},\n"
        
        << "    \"monthlyCharges\": {\"min\":" << monthlyChargeStats.min << ",\"max\":" << monthlyChargeStats.max 
        << ",\"mean\":" << monthlyChargeStats.mean << ",\"stddev\":" << monthlyChargeStats.stddev 
        << ",\"q1\":" << monthlyChargeStats.q1 << ",\"q2\":" << monthlyChargeStats.q2 << ",\"q3\":" << monthlyChargeStats.q3 << "},\n"
        
        << "    \"totalCharges\": {\"min\":" << totalChargeStats.min << ",\"max\":" << totalChargeStats.max 
        << ",\"mean\":" << totalChargeStats.mean << ",\"stddev\":" << totalChargeStats.stddev << "}\n"
        << "  },\n"

        << "  \"dataset\": {\n"
        << "    \"total_customers\": " << total << ",\n"
        << "    \"churned_count\": " << churned << ",\n"
        << "    \"retained_count\": " << (total - churned) << ",\n"
        << "    \"churn_rate\": " << churnRate << "\n"
        << "  },\n"

        << "  \"tenure_buckets\": {\n"
        << "    \"1_12\": {\"count\":" << t1_12.size() << ",\"churned\":" << getChurnCount(t1_12) << ",\"churn_rate\":" << bst.churnRateInRange(1,12) << "},\n"
        << "    \"13_24\": {\"count\":" << t13_24.size() << ",\"churned\":" << getChurnCount(t13_24) << ",\"churn_rate\":" << bst.churnRateInRange(13,24) << "},\n"
        << "    \"25_48\": {\"count\":" << t25_48.size() << ",\"churned\":" << getChurnCount(t25_48) << ",\"churn_rate\":" << bst.churnRateInRange(25,48) << "},\n"
        << "    \"49_plus\": {\"count\":" << t49_plus.size() << ",\"churned\":" << getChurnCount(t49_plus) << ",\"churn_rate\":" << bst.churnRateInRange(49,1000) << "}\n"
        << "  },\n"

        << "  \"charge_quartile_churn\": {\n"
        << "    \"q1\": " << q1_churn << ",\n"
        << "    \"q2\": " << q2_churn << ",\n"
        << "    \"q3\": " << q3_churn << ",\n"
        << "    \"q4\": " << q4_churn << "\n"
        << "  }\n"
        << "}\n";
}
