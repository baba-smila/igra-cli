#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir/..

# Style
source ./.sh/style.sh

root=..
if [[ $2 ]]; then root=$2; fi;
package=$1
packages=$root/packages
path=$packages/$package

echo -e "  ${C2}Packing $package...${X}"

cd $package

echo -ne "${C3}   - Cleaning..."
rm -rf $path 2> /dev/null && \
echo -e " OK"

echo -ne "   - Building..."
npm -n run build > /dev/null 2>&1 && \
echo -e " OK"

echo -ne "   - Creating package folder..."
mkdir $packages 2> /dev/null & \
cp -r . $path && \
echo -e " OK"

echo -ne "   - Removing unnecessary files..."
for f in $(cat $root/.unnecessary); do rm -rf "$path/$f" 2> /dev/null; done
echo -e " OK"

echo -e "  ${C2}Done packing $package.${X}"