cmake_minimum_required(VERSION 3.15)
project(ChurnSightPreprocessor)
set(CMAKE_CXX_STANDARD 17)

# Main executable
add_executable(preprocessor
    src/main.cpp
    src/data_loader.cpp
    src/hash_table.cpp
    src/bst.cpp
    src/queue_processor.cpp
    src/graph.cpp
    src/vector_ops.cpp
    src/exporter.cpp
)
target_include_directories(preprocessor PRIVATE src)
