#!/bin/bash
set -e
cd cpp
mkdir -p build
cd build
cmake .. -G "MinGW Makefiles" -DCMAKE_BUILD_TYPE=Release
mingw32-make -j4
echo "C++ preprocessor built at cpp/build/preprocessor"
