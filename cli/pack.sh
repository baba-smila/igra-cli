#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

# Style
source ../.sh/style.sh

# Begin
echo -e "${B}${C1}Packing IGRA CLI..."

../.sh/pack.sh cli

# Done
echo -e "${B}${C1}Done packing IGRA CLI.${X}"