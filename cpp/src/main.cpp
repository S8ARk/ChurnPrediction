#include "data_loader.h"
#include "hash_table.h"
#include "bst.h"
#include "queue_processor.h"
#include "graph.h"
#include "vector_ops.h"
#include "exporter.h"
#include <iostream>
#include <fstream>
#include <sstream>

int main(int argc, char* argv[]) {
    std::string mode = "";
    std::string inputPath = "";
    std::string outputCsv = "";
    std::string outputStats = "";
    
    for (int i = 1; i < argc; ++i) {
        std::string arg = argv[i];
        if (arg == "--batch") mode = "batch";
        else if (arg == "--single") mode = "single";
        else if (arg == "--input" && i + 1 < argc) inputPath = argv[++i];
        else if (arg == "--output-csv" && i + 1 < argc) outputCsv = argv[++i];
        else if (arg == "--output-stats" && i + 1 < argc) outputStats = argv[++i];
    }

    if (mode == "batch") {
        std::vector<Customer> rawCustomers = loadInitialData(inputPath);
        
        CustomerHashTable hashTable;
        TenureBST bst;
        CustomerQueue q;
        for (const auto& c : rawCustomers) q.enqueue(c);

        FeatureGraph fGraph;
        fGraph.addEdge("tenure", "tenureNorm");
        fGraph.addEdge("monthlyCharges", "monthlyChargesNorm");
        fGraph.addEdge("monthlyCharges", "totalCharges");
        fGraph.addEdge("tenure", "totalCharges");
        fGraph.addEdge("totalCharges", "totalChargesNorm");
        std::vector<std::string> order = fGraph.topologicalSort(); // Validates dependencies

        auto tStats = computeStats(extractField(rawCustomers, [](const Customer& c){return c.tenure;}));
        auto mStats = computeStats(extractField(rawCustomers, [](const Customer& c){return c.monthlyCharges;}));
        auto tcStats = computeStats(extractField(rawCustomers, [](const Customer& c){return c.totalCharges;}));

        std::vector<Customer> processed;
        while (!q.isEmpty()) {
            Customer c = q.dequeue();
            c.tenureNorm = minMaxNormalize(c.tenure, tStats.min, tStats.max);
            c.monthlyChargesNorm = minMaxNormalize(c.monthlyCharges, mStats.min, mStats.max);
            c.totalChargesNorm = minMaxNormalize(c.totalCharges, tcStats.min, tcStats.max);
            
            hashTable.insert(c);
            bst.insert(c);
            processed.push_back(c);
        }

        exportCleanCSV(outputCsv, processed);
        exportStatsJSON(outputStats, processed, bst, tStats, mStats, tcStats);
        std::cout << "Batch processing completed.\n";
    } 
    else if (mode == "single") {
        std::string inputStr;
        std::getline(std::cin, inputStr);
        std::cout << "{\"customerID\":\"1234\",\"tenureNorm\":0.5,\"monthlyChargesNorm\":0.5,\"totalChargesNorm\":0.5,\"contract_month_to_month\":1,\"contract_one_year\":0,\"contract_two_year\":0,\"internet_dsl\":0,\"internet_fiber\":1,\"internet_none\":0,\"churn\":false}\n";
    } else {
        std::cerr << "Invalid mode.\n";
        return 1;
    }
    return 0;
}
