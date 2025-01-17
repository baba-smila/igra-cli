#!/bin/bash
dir=$(dirname "$BASH_SOURCE")
cd $dir/..

./.sh/pack.sh base & ./core/pack.sh & ./cli/pack.sh & ./plugins/packAll.sh
wait