#!/bin/bash
dir=$(dirname "$BASH_SOURCE")

source=$1
target=$2

# Style
source $dir/style.sh

echo -ne "  ${C2}Merging node modules (${source##*/} to ${target##*/})...${X}"
rsync -au $source/node_modules/ $target/node_modules/ && \
echo -e "  ${C2}OK${X}"