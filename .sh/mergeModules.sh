#!/bin/bash
dir=$(dirname "$BASH_SOURCE")

source=$1
target=$2
name=${target##*/}

# Style
source $dir/style.sh

echo -e "[$name] ${C3}Merging node modules from ${source##*/}...${X}"
rsync -au $source/node_modules/ $target/node_modules/