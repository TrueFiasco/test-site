# chopexec1: runs when the cook count from info1 changes,
# which happens every time the text changes.
def onValueChange(channel, sampleIndex, val, prev):
    # the table that will hold one character per row
    dat = op('table2')
    dat.clear()

    # the text, read from the Evaluate DAT
    input_str = op('eval2')[0, 0].val

    # add each character in a new row
    for c in input_str:
        dat.appendRow([c])

    return
