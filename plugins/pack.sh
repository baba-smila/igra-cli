#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

# Style
source ../.sh/style.sh

# Begin
echo -e "${B}${C1}Packing IGRA plugins..."

mkdir ../packages/plugins 2> /dev/null

for dir in */; do
    dir=${dir%*/} 
    ../.sh/pack.sh plugins/$dir ../..
done

# Done
echo -e "${B}${C1}Done packing IGRA plugins.${X}"