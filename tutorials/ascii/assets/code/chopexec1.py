
def onOffToOn(channel, sampleIndex, val, prev):
	return

def whileOn(channel, sampleIndex, val, prev):
	return

def onOnToOff(channel, sampleIndex, val, prev):
	return

def whileOff(channel, sampleIndex, val, prev):
	return

def onValueChange(channel, sampleIndex, val, prev):
	dat = op('table2')
	dat.clear()
	
	# Get the input string
	input_str = op('eval2')[0, 0].val  # Change 'input1' to your DAT's name
	
	# Add each character in a new row
	for c in input_str:
		dat.appendRow([c])
		
	return
	return
	