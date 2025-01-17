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

cd $package

echo -ne "  ${C2}Building $package..."
npm -n run build > /dev/null && \
echo -e " OK${X}"
