program Robbo_Edytor;
uses crt,dos;
type
pl1=record
         ao:string[21];
         sxx:word;
         so:integer;
         end;
pl2=array[1..13] of pl1;
pli=array[1..100] of pl2;
plika=file of pli ;
var
 q:pli;
 plik:plika;
 cz,i,m,d,x,y,li,le,
 yr,xr,qq,qq1:integer;
 key,kkk:char;
 ke:string[12];
 Dir: SearchRec;
 P: PathStr;
 Di: DirStr;
 N: NameStr;
 E: ExtStr;
begin
clrscr;
for i:=4 to 24 do begin gotoxy(i,2);write('Í');end;
for i:=4 to 24 do begin gotoxy(i,4);write('Í');end;
gotoxy(3,3);write('º');
gotoxy(25,3);write('º');
gotoxy(3,4);write('È');
gotoxy(3,2);write('É');
gotoxy(25,2);write('»');
gotoxy(25,4);write('¼');
i:=0;
li:=0;
repeat
textattr:=15;
if li=1 then textattr:=56;
Gotoxy(10,3);write('Otworz');
textattr:=15;
if li=0 then textattr:=56;
Gotoxy(5,3);write('Nowy');
textattr:=15;
if li=2 then textattr:=56;
Gotoxy(17,3);write('Wyjscie');
textattr:=15;
gotoxy(80,25);
key:=readkey;
case key of
#75:li:=li-1;
#77:li:=li+1;
end;
if li=-1 then li:=0;
if li=3 then li:=2;
until key=#13;
if li=2 then halt;
if li=0 then begin
Gotoxy(3,5);write('Nazwa Pliku:');
for i:=4 to 15 do begin gotoxy(i,6);write('Í');end;
for i:=4 to 15 do begin gotoxy(i,8);write('Í');end;
gotoxy(3,7);write('º');
gotoxy(16,7);write('º');
gotoxy(3,8);write('È');
gotoxy(3,6);write('É');
gotoxy(16,6);write('»');
gotoxy(16,8);write('¼');
gotoxy(4,7);readln(ke);
end
else
begin
li:=0;
le:=0;
cz:=0;
FindFirst('*.lev', Archive, Dir);
while (DosError = 0) and (i<=5) do
begin
cz:=cz+1;
FindNext(Dir);
end;
for i:=6 to 15 do begin gotoxy(4,i);write('º');end;
for i:=6 to 15 do begin gotoxy(17,i);write('º');end;
for i:=5 to 16 do begin gotoxy(i,5);write('Í');end;
for i:=5 to 16 do begin gotoxy(i,15);write('Í');end;
gotoxy(4,15);write('È');
gotoxy(4,5);write('É');
gotoxy(17,5);write('»');
gotoxy(17,15);write('¼');
i:=0;
m:=0;
repeat
FindFirst('*.lev', Archive, Dir);
if m=0 then else for i:=0 to m-1 do
FindNext(Dir);

i:=0;
le:=0;
while (DosError = 0) and (i<=8) do
begin
FSplit(dir.name, Di, N, E);
textcolor(11);
textattr:=15;
if le=li then begin ke:=dir.name;textattr:=56;end;
gotoxy(5,6+i);write('            ');
gotoxy(5,6+i);write(n);
gotoxy(13,6+i);write(E);
gotoxy(13,6+i);write(' ');
FindNext(Dir);
i:=i+1;
le:=le+1;
end;
gotoxy(80,25);
key:=readkey;
case key of
#80:li:=li+1;
#72:li:=li-1;
end;
if li=-1 then begin li:=0;if m=0 then else m:=m-1;end;
if li>=9 then begin li:=8;if m>=cz-9 then else m:=m+1;end;
if li>=cz then li:=cz-1;
until key=#13;
{.....LOAD.....}
assign(plik,ke);
{$I-}
reset(plik);
{$I+}
if ioresult<>0 then begin
writeln(' Brak pliku ',ke,' ',#7,'!',#7,'!',#7,'!');exit;end
else begin
read(plik,q);
close(plik);
end;
end;
textattr:=15;
d:=1;
qq:=1;i:=1;

clrscr;
gotoxy(41,1);write('           - Legenda -');
gotoxy(41,2);write('SPACJA - puste pole');
gotoxy(41,3);write('1 - blok niezniszczalny,nieruchomy');
gotoxy(41,4);write('r - robot');
gotoxy(41,5);write('k("e") - statek kosmiczny');
gotoxy(41,6);write('b - blok zniszczalny,ruchomy');
gotoxy(41,7);write('z - blok zniszczalny,nieruchomy');
gotoxy(41,8);write('o - bomba');
gotoxy(41,9);write('t - srubka');
gotoxy(41,10);write('q - 500 punktow');
gotoxy(41,11);write('p - 1000 punktow');
gotoxy(41,12);write('l - dodatkowe zycie');
gotoxy(41,13);write('2 - 6, 3 - 7, 4 - 8, 5 - 9   -');
gotoxy(41,14);write('    drzwi - klucz');
gotoxy(41,15);write('A - B, C - D, E - F  - teleportacje');
gotoxy(41,16);write('G - H("h"), I - J, K("k") - L, M - N   -');
gotoxy(41,17);write('    przejscie na inny poziom.');
gotoxy(41,18);write('    Uwaga !!!');
gotoxy(41,19);write('    W nawiasach zapisano jakim klawiszem');
gotoxy(41,20);write('    wywolac dany znak,np. k("e") - aby ');
gotoxy(41,21);write('    wywolac znak "k" wciskamy "e"');
gotoxy(41,23);write('Tab=zmiana poziomu; +,-=zmiana zmiennej');
gotoxy(41,24);write('*,/=zmiana planszy');
for qq1:=0 to 40 do begin gotoxy(40+qq1,22);write('²');end;
for qq1:=1 to 25 do begin gotoxy(39,qq1);write('²');end;
for qq1:=0 to 22 do begin gotoxy(qq1+1,3);write('±');end;
for qq1:=0 to 22 do begin gotoxy(qq1+1,17);write('±');end;
for qq1:=0 to 14 do begin gotoxy(1,qq1+3);write('±');end;
for qq1:=0 to 14 do begin gotoxy(23,qq1+3);write('±');end;
y:=1;
x:=1;
repeat
gotoxy(27,1);write(ke);
gotoxy(1,1);write('   - Plansza nr ',qq,' -  ');
gotoxy(1,2);write('      Poziom nr ',m+1);
gotoxy(1,19);write('Czas-easy:',q[1,i].sxx-2,'     ');
gotoxy(1,20);write('Czas-medium:',q[2,i].sxx-2,'     ');
gotoxy(1,21);write('Czas-hard:',q[3,i].sxx-2,'     ');
gotoxy(1,22);write('Premia za przejscie:',q[2,i].so,'     ');
gotoxy(1,23);write('Bomby:',q[1,i].so,'     ');
gotoxy(1,24);write('Save game:');
if q[3,i].so=1 then write('Nie') else write('Tak');
for y:=1 to 13 do begin gotoxy(2,y+3);
for x:=1 to 21 do
write(q[y,i+m].ao[x]);end;
m:=0;
gotoxy(27,2);write('x,y=(',x,',',y,') ');
repeat
gotoxy(x+1,y+3);
if d=1 then begin
key:=readkey;
case key of
#80:y:=y+1;
#72:y:=y-1;
#75:x:=x-1;
#77:x:=x+1;
#43:d:=2;
#45:d:=7;
end;
if key=#42 then begin m:=0;qq:=qq+1;if q[4,i].so=0 then i:=i+2 else i:=i+1;end;
if key=#47 then begin m:=0;qq:=qq-1;if q[4,i-1].so=1 then i:=i-1 else i:=i-2;end;
if i<1 then begin i:=1;qq:=1;end;
if y=0 then y:=13;
if x=0 then x:=21;
if y=14 then y:=1;
if x=22 then x:=1;
if (key=#9) and (q[4,i].so=0) then begin
case m of
0:m:=1;
1:m:=0;
end;
gotoxy(1,2);write('      Poziom nr ',m+1);
for yr:=1 to 13 do begin gotoxy(2,yr+3);
for xr:=1 to 21 do
write(q[yr,i+m].ao[xr]);end;
end;
gotoxy(27,2);write('x,y=(',x,',',y,') ');
gotoxy(x+1,y+3);
if (key='1') or (key='2') or (key='3') or (key='4') or (key='5') or (key='6') or
(key='7') or (key='8') or (key='9') or (key='A') or (key='B') or (key='C') or
(key='D') or (key='E') or (key='F') or (key='G') or (key='h') or (key='I') or
(key='J') or (key='k') or (key='L') or (key='z') or (key='o') or (key='b') or
(key='e') or (key='r') or (key='t') or (key='q') or (key='p') or (key='t') or
(key='l') or (key=' ') then begin
case key of
'h':key:='H';
'k':key:='K';
'e':key:='k';
end;
write(key);q[y,i+m].ao[x]:=key;end;
gotoxy(x+1,y+3);
end;
if d=2 then begin
repeat
textcolor(3);
gotoxy(1,19);write('Czas-easy:',q[1,i].sxx-2,' ');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=3;
#45:d:=1;
#75:q[1,i].sxx:=q[1,i].sxx-5;
#77:q[1,i].sxx:=q[1,i].sxx+5;
end;
if q[1,i].sxx<7 then q[1,i].sxx:=7;
if q[1,i].sxx>602 then q[1,i].sxx:=602;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,19);write('Czas-easy:',q[1,i].sxx-2);
end;
if d=3 then begin
repeat
textcolor(3);
gotoxy(1,20);write('Czas-medium:',q[2,i].sxx-2,' ');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=4;
#45:d:=2;
#75:q[2,i].sxx:=q[2,i].sxx-5;
#77:q[2,i].sxx:=q[2,i].sxx+5;
end;
if q[2,i].sxx<7 then q[2,i].sxx:=7;
if q[2,i].sxx>602 then q[2,i].sxx:=602;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,20);write('Czas-medium:',q[2,i].sxx-2);
end;
if d=4 then begin
repeat
textcolor(3);
gotoxy(1,21);write('Czas-hard:',q[3,i].sxx-2,' ');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=5;
#45:d:=3;
#75:q[3,i].sxx:=q[3,i].sxx-5;
#77:q[3,i].sxx:=q[3,i].sxx+5;
end;
if q[3,i].sxx<7 then q[3,i].sxx:=7;
if q[3,i].sxx>602 then q[3,i].sxx:=602;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,21);write('Czas-hard:',q[3,i].sxx-2);
end;
if d=5 then begin
repeat
textcolor(3);
gotoxy(1,22);write('Premia za przejscie:',q[2,i].so,' ');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=6;
#45:d:=4;
#75:q[2,i].so:=q[2,i].so-25;
#77:q[2,i].so:=q[2,i].so+25;
end;
if q[2,i].so=-25 then q[2,i].so:=0;
if q[2,i].so>3200 then q[2,i].so:=3200;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,22);write('Premia za przejscie:',q[2,i].so);
end;
if d=6 then begin
repeat
textcolor(3);
gotoxy(1,23);write('Bomby:',q[1,i].so,' ');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=7;
#45:d:=5;
#75:q[1,i].so:=q[1,i].so-1;
#77:q[1,i].so:=q[1,i].so+1;
end;
if q[1,i].so=-1 then q[1,i].so:=0;
if q[1,i].so=100 then q[1,i].so:=99;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,23);write('Bomby:',q[1,i].so);
end;
if d=7 then begin
repeat
textcolor(3);
gotoxy(1,24);write('Save game:');
if q[3,i].so=1 then write('Nie') else write('Tak');
gotoxy(80,25);
key:=readkey;
case key of
#43:d:=1;
#45:d:=6;
#75:q[3,i].so:=1;
#77:q[3,i].so:=2;
end;
until (key=#27) or (key=#43) or (key=#45);
textcolor(11);
gotoxy(1,24);write('Save game:');
if q[3,i].so=1 then write('Nie') else write('Tak');
end;

until (key=#27) or (key=#42) or (key=#47);
until key=#27;
clrscr;
writeln('Save {T/N}');
key:=readkey;
if (key='T') or (key='t') then begin
{.....SAVE.....}
assign(plik,ke);
{$I-}
reset(plik);
{$I+}
if ioresult<>0 then
rewrite(plik);
write(plik,q);
close(plik);
end;
end.
