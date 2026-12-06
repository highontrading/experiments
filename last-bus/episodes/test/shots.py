from shotlib import *
objs = [dict(obj="coin", surface="wood"), dict(obj="ticket", name="Pooja More", age="Age 10", single=True), dict(obj="logbook", stage="wet", surface="dark"),
        dict(obj="newspaper", surface="wood"), dict(obj="drawing"), dict(obj="letter", surface="seat"), dict(obj="clock", surface="dark"),
        dict(obj="fees"), dict(obj="tickets", named="KISHAN MORE", surface="dark"), dict(obj="mirror", view="woman", surface="dark"), dict(obj="shoe", surface="road"), dict(obj="bell", surface="dark")]
ph = ["I was told","Never stop","Sonwadi,","My wife","Her school","So I took","Bus forty-four","The driver,","I laughed.","The ghat road","Three passengers.","The barrier"]
SHOTS = [shot(f"ins{k}", at=(None if k==0 else ph[k]), set="insert", st=o) for k,o in enumerate(objs)]
