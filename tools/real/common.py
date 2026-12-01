"""Round 126: shared by tools/real/*.py. Real players' names, hashed the way the game hashes (core 20_engine strHash,
FNV-1a over UTF-16 code units) after the game's own folding (core 21_real realFold: accents off, lower case, single
spaces), so an invented name that happens to be a real man's is drawn again (Arsenal's keeper came out "Hugo Sanchez")."""
import unicodedata

def fold(n):
    n = ''.join(c for c in unicodedata.normalize('NFKD', n or '') if not unicodedata.combining(c))
    return ' '.join(n.lower().split())

def str_hash(s):
    h = 2166136261
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | (b[i + 1] << 8))) * 16777619) & 0xFFFFFFFF
    return h

def b36(n):
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while True:
        n, r = divmod(n, 36); o = d[r] + o
        if not n: return o

def avoid(names):
    """the names as one string of base-36 hashes, comma separated (the game reads REAL_DATA.avoid)"""
    hs = sorted({str_hash(fold(n)) for n in names if n and ' ' in fold(n)})
    return ','.join(b36(h) for h in hs)

# famous retired players the data files don't carry (an invented name should never be one); a guard, not a register
LEGENDS = {
 'soccer': ['Hugo Sanchez','Diego Maradona','Pele Santos','Johan Cruyff','Franz Beckenbauer','Zinedine Zidane','Ronaldo Nazario',
   'Thierry Henry','Dennis Bergkamp','Alan Shearer','Wayne Rooney','Steven Gerrard','Frank Lampard','Paul Scholes','Ryan Giggs',
   'David Beckham','Gary Lineker','Bobby Charlton','Bobby Moore','George Best','Kenny Dalglish','Ian Rush','Eric Cantona',
   'Peter Schmeichel','Roy Keane','Patrick Vieira','John Terry','Didier Drogba','Andrea Pirlo','Paolo Maldini','Fernando Torres',
   'Xavi Hernandez','Andres Iniesta','Carles Puyol','Iker Casillas','Raul Gonzalez','Luis Figo','Michael Owen','Jamie Carragher',
   'Sergio Aguero','David Silva','Vincent Kompany','Yaya Toure','Cesc Fabregas','Robin van Persie','Luis Suarez','Gareth Bale',
   'Frank Rijkaard','Marco van Basten','Ruud Gullit','Gianluigi Buffon','Lothar Matthaus','Gerd Muller','Michel Platini','Ruud van Nistelrooy'],
 'football': ['Tom Brady','Peyton Manning','Joe Montana','Jerry Rice','Jim Brown','Walter Payton','Barry Sanders','Emmitt Smith',
   'Lawrence Taylor','Reggie White','Dan Marino','John Elway','Brett Favre','Randy Moss','Calvin Johnson','Ray Lewis','Deion Sanders',
   'Drew Brees','Aaron Donald','J.J. Watt','Adrian Peterson','LaDainian Tomlinson','Marshall Faulk','Steve Young','Troy Aikman',
   'Michael Irvin','Terrell Owens','Larry Fitzgerald','Rob Gronkowski','Ed Reed','Troy Polamalu','Bo Jackson','Tim Tebow'],
 'basketball': ['Michael Jordan','Kobe Bryant','Magic Johnson','Larry Bird','Shaquille O\'Neal','Tim Duncan','Kareem Abdul-Jabbar',
   'Wilt Chamberlain','Bill Russell','Hakeem Olajuwon','Dirk Nowitzki','Allen Iverson','Kevin Garnett','Dwyane Wade','Charles Barkley',
   'Karl Malone','John Stockton','Scottie Pippen','Patrick Ewing','David Robinson','Steve Nash','Jason Kidd','Ray Allen','Paul Pierce',
   'Vince Carter','Tracy McGrady','Dennis Rodman','Isiah Thomas','Julius Erving','Jerry West','Oscar Robertson','Elgin Baylor'],
 'hockey': ['Wayne Gretzky','Mario Lemieux','Gordie Howe','Bobby Orr','Mark Messier','Jaromir Jagr','Steve Yzerman','Joe Sakic',
   'Patrick Roy','Martin Brodeur','Dominik Hasek','Teemu Selanne','Nicklas Lidstrom','Ray Bourque','Paul Coffey','Brett Hull',
   'Mike Bossy','Guy Lafleur','Maurice Richard','Jean Beliveau','Bobby Hull','Phil Esposito','Marcel Dionne','Peter Forsberg',
   'Henrik Lundqvist','Pavel Datsyuk','Chris Chelios','Scott Niedermayer','Henrik Sedin','Daniel Sedin','Jarome Iginla'],
 'baseball': ['Babe Ruth','Hank Aaron','Willie Mays','Ted Williams','Lou Gehrig','Mickey Mantle','Joe DiMaggio','Jackie Robinson',
   'Barry Bonds','Derek Jeter','Ken Griffey','Cal Ripken','Roberto Clemente','Sandy Koufax','Nolan Ryan','Randy Johnson','Greg Maddux',
   'Pedro Martinez','Mariano Rivera','Ichiro Suzuki','David Ortiz','Albert Pujols','Alex Rodriguez','Tony Gwynn','Pete Rose',
   'Ty Cobb','Stan Musial','Reggie Jackson','Johnny Bench','Roger Clemens','Chipper Jones','Frank Thomas','Miguel Cabrera']}
