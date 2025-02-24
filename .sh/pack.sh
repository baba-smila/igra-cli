#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
root=$(realpath $dir/..)
sh=$root/.sh
name=$1
title=${name##*/}
usesPaths=$2
path=$root/$name
packages=$root/packages
package=$packages/$name
core=$root/core

if [ "$usesPaths" == "true" ]; then src=$name; fi;

# Style
source $root/.sh/style.sh

echo -e "[$title] ${C3}Cleaning...${X}"
rm -rf $package 2> /dev/null

cd $path
echo -e "[$title] ${C3}Building...${X}"
npm -n run build > /dev/null

echo -e "[$title] ${C3}Copying...${X}"
mkdir $packages 2> /dev/null & \
cp -r . $package

cd $package
echo -e "[$title] ${C3}Removing unnecessary...${X}"
for f in $(cat $root/.unnecessary); do rm -rf $f 2> /dev/null; done

# Auto generate package.json exports
echo -e "[$title] ${C3}Generating exports...${X}"
$sh/generateExports.ts $package dist $src

# Copy version from core
if [ "$name" != "core" ]
then
    echo -e "[$title] ${C3}Matching versions...${X}"
    $sh/copyVersion.ts $root/package.json $package/package.json
fi

echo -e "[$title] ${C3}Done.${X}"