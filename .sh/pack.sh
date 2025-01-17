#!/bin/bash
dir=$(dirname "$BASH_SOURCE")

root=$(realpath $dir/..)
sh=$root/.sh
name=$1
usesPaths=$2
path=$root/$name
packages=$root/packages
package=$packages/$name
core=$root/core

if [ "$usesPaths" == "true" ]; then src=$name; fi;

# Style
source $root/.sh/style.sh

echo -e "  ${C2}Packing $name...${X}"

echo -ne "${C3}   - Cleaning..."
rm -rf $package 2> /dev/null && \
echo -e " OK"

cd $path
echo -ne "   - Building..."
npm -n run build > /dev/null && \
echo -e " OK"

echo -ne "   - Creating package folder..."
mkdir $packages 2> /dev/null & \
cp -r . $package && \
echo -e " OK"

cd $package
echo -ne "   - Removing unnecessary files..."
for f in $(cat $root/.unnecessary); do rm -rf $f 2> /dev/null; done
echo -e " OK"

# Auto generate package.json exports
echo -ne "   - Generating package.json exports..."
$sh/generateExports.ts $package dist $src && \
echo -e " OK"

# Copy version from core
if [ "$name" != "core" ]
then
    echo -ne "   - Matching package versions with core..."
    $sh/copyVersion.ts $core/package.json $package/package.json && \
    echo -e " OK"
fi

echo -e "  ${C2}Done packing $name.${X}"