#include "graph.h"
#include <stdexcept>

void FeatureGraph::addNode(const std::string& feature) {
    if (adjList.find(feature) == adjList.end()) {
        adjList[feature] = std::vector<std::string>();
        nodes.insert(feature);
    }
}

void FeatureGraph::addEdge(const std::string& from, const std::string& to) {
    addNode(from);
    addNode(to);
    adjList[from].push_back(to);
}

std::vector<std::string> FeatureGraph::topologicalSort() {
    std::unordered_map<std::string, int> inDegree;
    for (const auto& node : nodes) {
        inDegree[node] = 0;
    }
    for (const auto& pair : adjList) {
        for (const auto& neighbor : pair.second) {
            inDegree[neighbor]++;
        }
    }

    std::vector<std::string> result;
    std::vector<std::string> zeroInDegree;

    for (const auto& pair : inDegree) {
        if (pair.second == 0) {
            zeroInDegree.push_back(pair.first);
        }
    }

    while (!zeroInDegree.empty()) {
        std::string current = zeroInDegree.back();
        zeroInDegree.pop_back();
        result.push_back(current);

        for (const auto& neighbor : adjList[current]) {
            inDegree[neighbor]--;
            if (inDegree[neighbor] == 0) {
                zeroInDegree.push_back(neighbor);
            }
        }
    }

    if (result.size() != nodes.size()) {
        throw std::runtime_error("Cycle detected in FeatureGraph");
    }

    return result;
}
