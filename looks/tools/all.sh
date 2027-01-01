cd /tmp/claude-0/s/841488261799/scratchpad/w
P=v/bin/python
$P gc.py cup 300 16; $P gc.py lid 300 16; $P gc.py small 300 24
$P gw.py on 800 40; $P gw.py off 800 40; $P gw.py tilt 640 32
$P gc.py cup 1400 40; $P gc.py lid 900 40; $P gc.py lidonly 800 32
echo done > renders.done
