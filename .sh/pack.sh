#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir/..

NF="\033[0m"
C="\033[38;5;74m"
CG="\033[38;5;8m"

name=$1
packages=../packages
path=$packages/$name

echo -e "  ${C}Packing $name ($path)...${NF}"

cd $name

echo -ne "${CG}   - Cleaning..."
rm -rf $path 2> /dev/null && \
echo -e " OK"

echo -ne "   - Building..."
npm -n run build > /dev/null 2>&1 && \
echo -e " OK"

echo -ne "   - Creating package folder..."
mkdir $packages 2> /dev/null && \
cp -r . $path && \
echo -e " OK"

echo -ne "   - Removing unnecessary files..."
for f in $(cat ../.unnecessary); do rm -rf "$path/$f" 2> /dev/null; done
echo -e " OK"

echo -e "  ${C}Done packing $name.${NF}"