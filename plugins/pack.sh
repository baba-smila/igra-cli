#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir

NF="\033[0m"
FB="\033[1m"
CG="\033[38;5;45m"
C="\033[38;5;74m"

script=$(readlink -f "$0")
here=$(dirname "$script")
cd $here

plugin=$1

rm -rf ../packages/$1

echo -e "${FB}${CG}Packing $1 plugin..."

../.sh/pack.sh plugins/$1

echo -e "${FB}${CG}Done packing $1 plugin.${FN}"

