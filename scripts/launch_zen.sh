#!/bin/bash
if ! pgrep -x zen-browser > /dev/null; then
  zen-browser &
fi
