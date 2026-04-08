#pragma once
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

class FeatureGraph {
private:
    std::unordered_map<std::string, std::vector<std::string>> adjList;
    std::unordered_set<std::string> nodes;
    
public:
    void addNode(const std::string& feature);
    void addEdge(const std::string& from, const std::string& to);
    std::vector<std::string> topologicalSort();   // throws if cycle detected
};
