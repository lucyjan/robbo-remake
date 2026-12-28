program Robbo_Pc;
uses dos,crt,graph;
type
plik2=record
        dif:integer;
        so,tim:boolean;
        fil:string[8];
        end;
pl1=record
         ao:string[21];
         sxx:word;
         so:integer;
         end;
hi1=record
         naz:string[22];
         wy:real;
         lev,pt1,pt2:integer;
         end;
sa1=record
         naz:string[10];
         lei,liv,lev,pkt,pkt1:integer;
         end;
sa3=array[1..6] of sa1;
sa4=file of sa3 ;
hi3=array[1..10] of hi1;
hi4=file of hi3 ;
pl2=array[1..13] of pl1;
pli=array[1..100] of pl2;
plika=file of pli ;
plika2=file of plik2 ;
var
 q:pli;
 his:hi4;
 sava:sa4;
 diff:plik2;
 diff0:plika2;
 hi:hi3;
 sa:sa3;
 x06,x07,y06,y07,x02,x03,x04,x05,y02,y03,y04,y05,xo,yo,xy,yx,xx,yy,
 cz,i,m,d,x,y,xr,yr,xk,yk,y1,x1,tt,t1,li,le,
 yx1,pkt,pkt1,qq,qq1,q1,q2,q3,q4,q5,q6,q7:integer;
  ccc,ii,lc,cl,c,cc,t: Integer;
 b1o,b2,b3,bb1,bb,bo,coo,boo,k2,k3,k4,k5:boolean;
 wy1:real;
 hx,mi,sx,hund,ssxx,sxs:word;
 key,kk,kkk:char;
 plik:plika;
 ke:string;
procedure graa ;forward;
procedure options; forward;
procedure plan; forward;
procedure wpis; forward;
procedure high; forward;
procedure score; forward;
procedure intro;forward;
procedure save;forward;

function op(a: integer;b:boolean): integer;
var
d: integer;
begin
{GetTime(hx,mi,sx,hund);
r9:=hunt;
repeat
GetTime(hx,mi,sx,hund);
if r9<>hunt then else begin
a:=a-1;
r9:=hunt;
end;
if b=true then if keypressed then a:=0;
until a=0;}
d:=a;
d:=d div 10;
delay(d);
end;

procedure intro;
label 5,6;
begin
setcolor(13);
c:=0;
{G}
line(60-c,80+c,60+c,280-c);
line(60-c,280+c,100+c,280-c);
line(100+c,280-c,100-c,80+c);
line(100+c,80-c,60-c,80+c);
line(60-c,80+c,170+c,68-c);
line(170-c,68+c,200+c,68-c);
line(100-c,80+c,200+c,68-c);
line(200-c,68+c,200+c,99-c);
line(200-c,99+c,130+c,114-c);
line(130-c,114+c,130+c,226-c);
line(130-c,226+c,175+c,205-c);
line(175-c,205+c,175+c,165-c);
line(175-c,165+c,145+c,175-c);
line(145-c,175+c,145+c,145-c);
line(100-c,280+c,200+c,223-c);
line(200-c,223+c,200+c,130-c);
line(200-c,130+c,145+c,145-c);
line(175-c,205+c,141+c,205-c);
line(141-c,205+c,141+c,175-c);
line(141-c,205+c,130+c,211-c);
line(145-c,175+c,130+c,175-c);
line(145-c,145+c,130+c,145-c);
line(200-c,130+c,170+c,130-c);
line(170-c,130+c,130+c,140-c);
op(3000,true);
if keypressed then goto 5;
{.}
line(200-c,210+c,223+c,210-c);
line(223-c,210+c,223+c,182-c);
line(223-c,210+c,246+c,198-c);
line(246-c,198+c,246+c,171-c);
line(246-c,171+c,223+c,182-c);
line(223-c,182+c,200+c,182-c);
line(200-c,179+c,219+c,171-c);
line(219-c,171+c,245+c,171-c);
op(3000,true);
if keypressed then goto 5;
{I}
line(230-c,60+c,230+c,171-c);
line(230-c,60+c,257+c,60-c);
line(257-c,60+c,257+c,191-c);
line(257-c,191+c,246+c,191-c);
line(257-c,191+c,280+c,179-c);
line(280-c,179+c,280+c,57-c);
line(280-c,57+c,257+c,60-c);
line(280-c,57+c,257+c,57-c);
line(257-c,57+c,230+c,60-c);
op(3000,true);
if keypressed then goto 5;
{.}
line(280-c,168+c,299+c,168-c);
line(299-c,168+c,299+c,145-c);
line(299-c,145+c,280+c,145-c);
line(299-c,145+c,318+c,136-c);
line(299-c,168+c,318+c,157-c);
line(318-c,157+c,318+c,136-c);
line(318-c,136+c,298+c,136-c);
line(298-c,136+c,280+c,143-c);
op(3000,true);
if keypressed then goto 5;
{L}
line(330-c,151+c,330+c,51-c);
line(330-c,51+c,307+c,51-c);
line(307-c,51+c,307+c,136-c);
line(330-c,151+c,380+c,122-c);
line(330-c,151+c,318+c,151-c);
line(380-c,122+c,380+c,107-c);
line(380-c,107+c,348+c,121-c);
line(348-c,121+c,348+c,48-c);
line(348-c,48+c,330+c,51-c);
line(348-c,48+c,329+c,48-c);
line(329-c,48+c,307+c,51-c);
line(380-c,107+c,363+c,107-c);
line(363-c,107+c,348+c,113-c);
op(3000,true);
if keypressed then goto 5;
{.}
line(393-c,115+c,407+c,107-c);
line(393-c,115+c,393+c,100-c);
line(393-c,100+c,407+c,94-c);
line(407-c,94+c,407+c,107-c);
line(407-c,94+c,393+c,94-c);
line(393-c,115+c,380+c,115-c);
line(393-c,100+c,378+c,100-c);
line(378-c,100+c,393+c,94-c);
line(378-c,100+c,378+c,107-c);
op(5000,true);
 if keypressed then goto 5;
setcolor(14);
for c:=1 to 9 do begin
op(3000,true);
 if keypressed then goto 5;
if c=1 then begin
{S}
ellipse(240,302,180,360,22,17);
ellipse(240,302,180,360,12,7);
ellipse(240,302,0,90,22,17);
ellipse(240,302,0,90,12,7);
ellipse(240,277,0,270,22,17);
ellipse(240,277,0,270,12,7);
line(252,277,262,277);
line(218,302,228,302);
end;
if c=2 then begin
{T}
line(280,260,280,270);
line(280,270,300,270);
line(300,270,300,320);
line(300,320,310,320);
line(310,320,310,270);
line(310,270,330,270);
line(330,270,330,260);
line(330,260,280,260);
end;
if c=3 then begin
{U}
ellipse(375,300,180,360,25,20);
ellipse(375,300,180,360,15,10);
line(350,260,350,300);
line(360,260,360,300);
line(400,260,400,300);
line(390,260,390,300);
line(350,260,360,260);
line(390,260,400,260);
end;
if c=4 then begin
{D}
ellipse(430,290,270,360,35,30);
ellipse(430,290,270,360,25,20);
ellipse(430,290,0,90,35,30);
ellipse(430,290,0,90,25,20);
line(430,260,420,260);
line(420,260,420,320);
line(420,320,430,320);
line(430,270,430,310);
line(400,260,400,304);
end;
if c=5 then begin
{I}
rectangle(485,260,495,320);
end;
if c=6 then begin
{O}
ellipse(540,290,0,360,25,30);
ellipse(540,290,0,360,15,20);
end;
if (c=7) or (c=8) or (c=9) then begin
end;
end;
for c:=0 to 25 do
for cl:=1 to 2 do begin
if cl=1 then setcolor(14) else begin
op(100,true);
 if keypressed then goto 5;
setcolor(black);
end;
if c=25 then setcolor(14);
line(280,260-c,280,270-c);
line(280,270-c,300,270-c);
line(310,270-c,330,270-c);
line(330,270-c,330,260-c);
line(330,260-c,280,260-c);
putpixel(300,270-c,14);
putpixel(310,270-c,14);
end;
for c:=20 to 160 do
for cl:=1 to 2 do begin
if cl=1 then setcolor(14) else begin
 op(100,true);
 if keypressed then goto 5;
setcolor(black);
end;
if c=160 then setcolor(14);
if c<=80 then begin
if c=80 then setcolor(14);
line(300-c,235,300-c,245);
putpixel(300-c,245,14);
putpixel(300-c,235,14);
if c=80 then setcolor(black);
end;
line(310+c,235,310+c,245);
putpixel(310+c,245,14);
putpixel(310+c,235,14);
end;
for c:=0 to 25 do
for cl:=1 to 2 do begin
if cl=1 then setcolor(14) else begin
 op(100,true);
 if keypressed then goto 5;
setcolor(black);
end;
if c=25 then setcolor(14);
line(485,260-c,495,260-c);
putpixel(485,260-c,14);
putpixel(495,260-c,14);
end;
for c:=0 to 12 do
for cl:=1 to 2 do begin
if cl=1 then setcolor(14) else begin
 op(100,true);
 if keypressed then goto 5;
setcolor(black);
end;
if c=12 then setcolor(14);
ellipse(540+c,290-c,0,360,25+c,30+c);
ellipse(540+c,290-c,0,360,15+c,20+c);
end;
setcolor(14);
outtextxy(220,335,'');
{usuniete przed publikacja}
{}
{}
op(4000,true);
if keypressed then goto 5;
for lc:=1 to 5 do begin
op(500,true);
if keypressed then goto 5;
setcolor(12);
settextstyle(DefaultFont,HorizDir,2);
case lc of
1:outtextxy(170,395,'P                 E');
2:outtextxy(170,395,'P R             J E');
3:outtextxy(170,395,'P R E         U J E');
4:outtextxy(170,395,'P R E Z     T U J E');
5:outtextxy(170,395,'P R E Z E N T U J E');
end;
end;
op(20000,true);
if keypressed then goto 5;
if keypressed then
5:key:=readkey;
clearDevice;
for t:=1 to 9 do
for i:=1 to 2 do begin
 if i=1 then setcolor(11) else setcolor(0);
 if t=9 then setcolor(11);
op(200,true);
if keypressed then goto 6;
  SetTextStyle(1, 0, t);
  OutTextxy(145-t*13,105-t*8,'The');
end;
for t:=1 to 7 do
for i:=1 to 2 do begin
 if i=1 then setcolor(9) else setcolor(0);
 if t=7 then setcolor(9);
op(200,true);
if keypressed then goto 6;

  SetTextStyle(3, 0, 0);
  OutTextxy(285,-62+t*17,'new');
end;
for t:=1 to 10 do
for i:=1 to 2 do begin
 if i=1 then setcolor(14) else setcolor(0);
 if t=10 then setcolor(14);
op(200,true);
if keypressed then goto 6;
  SetTextStyle(7, HorizDir, 7);
  OutTextxy(620-t*40,63,'world');
end;
for t:=1 to 10 do
for i:=1 to 2 do begin
 if i=1 then setcolor(12) else setcolor(0);
 if t=10 then setcolor(12);
op(200,true);
if keypressed then goto 6;
  SetTextStyle(4, 0, t);
  OutTextxy(560-t*13,85-t*8,'of');
end;
for t:=1 to 10 do
for i:=1 to 2 do begin
 if i=1 then setcolor(9) else setcolor(0);
 if t=10 then setcolor(9);
op(200,true);
if keypressed then goto 6;
  SetTextStyle(10, HorizDir, t);
  OutTextxy(295-t*27,220-t*15,'Robbo');
end;
for t:=1 to 5 do
for i:=1 to 2 do begin
 if i=1 then setcolor(12) else setcolor(0);
 if t=5 then setcolor(12);
op(200,true);
if keypressed then goto 6;
  SetTextStyle(2, 0, 4);
  OutTextxy(805-t*60,496-t*20,'Program by');
  SetTextStyle(1, HorizDir, 0);
   OutTextxy(785-t*60,492-t*20,'');
   OutTextxy(785-t*60,527-t*20,'G.I.L.');
 if i=1 then setcolor(13) else setcolor(0);
 if t=5 then setcolor(13);
  line(750-t*60,490-t*20,750-t*60,600-t*20);
  line(770-t*60,470-t*20,980-t*60,470-t*20);
  ellipse(770-t*60,490-t*20,90,180,20,20);
  line(753-t*60,493-t*20,753-t*60,600-t*20);
  line(773-t*60,473-t*20,980-t*60,473-t*20);
  ellipse(773-t*60,493-t*20,90,180,20,20);
end;
op(200,true);
if keypressed then goto 6;
 setcolor(11);
  SetTextStyle(2, 0, 7);
 Outtextxy(50,450,'(c) Copyright G.I.L. Studio 1997');
6:key:=readkey;
cleardevice;
end;
{procedure laser;
begin
for y:=1 to 13 do
for x:=1 to 21 do begin
if q[y,i].ao[x]='<' then begin
repeat
setcolor(0);
line(3+30*yx1,30*y-15,30*yx1-23,30*y-15);
yx1:=yx1-1;
until yx1=1;
yx1:=x;
repeat
yx1:=yx1-1;
if (y=yr) and (yx1=xr) then boo:=true;
if (q[y,i].ao[yx1]=' ') or (y<>yr) and (yx1<>xr) then begin
setcolor(white);
line(3+30*yx1,30*y-15,30*yx1-23,30*y-15);
end;
until q[y,i].ao[yx1]<>' ';
end;
end;
end;}
procedure graa;
label 1,2;
begin
repeat
plan;
case diff.dif of
2:q[1,i].sxx:=q[2,i].sxx;
3:q[1,i].sxx:=q[3,i].sxx;
end;
xr:=0;yr:=0;
tt:=0;
k2:=false;
k3:=false;
k4:=false;
k5:=false;
boo:=false;

cz:=q[1,i].sxx;
for y:=1 to 13 do
for x:=1 to 21 do
if q[y,i].ao[x]='k' then b2:=false
else b2:=true;
for y:=1 to 13 do
for x:=1 to 21 do
if q[y,i].ao[x]='t' then tt:=tt+1;
if q[3,i].so=2 then
for y:=1 to 13 do
for x:=1 to 21 do
if q[y,i+1].ao[x]='t' then tt:=tt+1;
t1:=tt;
yy:=tt;
ClearViewPort;
ke:='';
tt:=-2;
score;
for qq:=0 to 1 do begin
case qq of
1:qq1:=(le div 1)-(le div 10)*10;
0:qq1:=(le div 10)-(le div 100)*10;
end;
case qq1 of
0:ke:=ke+'0';
1:ke:=ke+'1';
2:ke:=ke+'2';
3:ke:=ke+'3';
4:ke:=ke+'4';
5:ke:=ke+'5';
6:ke:=ke+'6';
7:ke:=ke+'7';
8:ke:=ke+'8';
9:ke:=ke+'9';
end;
end;
SetTextStyle(1, 0, 0);
setcolor(11);
outtextxy(250,140,'LEVEL '+ke);
op(10000,true);
outtextxy(225,190,'GET READY !');
op(10000,false);
setcolor(0);
outtextxy(250,140,'LEVEL '+ke);
outtextxy(225,190,'GET READY !');
tt:=yy;
if tt=-2 then else
2:ClearViewPort;
ke:='';
yy:=0;
y:=1;x:=1;
xx:=0;
repeat
{Sciany}
setcolor(white);
if q[y,i].ao[x]='1' then begin
rectangle(5+30*x,30*y,30*x-25,30*y-30);
rectangle(30*x,30*y-5,30*x-20,30*y-25);
line(30*x+5,30*y,30*x,30*y-5);
line(30*x-25,30*y-30,30*x-20,30*y-25);
line(5+30*x,30*y-30,30*x,30*y-25);
line(30*x-25,30*y,30*x-20,30*y-5);
cc:=cc+1;
SetFillStyle(1,cc);
floodfill(30*x-19,30*y-24,white);
floodfill(30*x-1,30*y-1,white);
floodfill(30*x+3,30*y-25,white);
end;
{1000}
setcolor(14);
if q[y,i].ao[x]='p' then begin
rectangle(4+30*x,30*y-1,30*x-24,30*y-29);
SetTextStyle(2, 0, 0);
outtextxy(30*x-21,30*y-21,'1000');
end;
{500}
setcolor(14);
if q[y,i].ao[x]='q' then begin
SetTextStyle(2, 0, 0);
rectangle(4+30*x,30*y-1,30*x-24,30*y-29);
outtextxy(30*x-18,30*y-21,'500');
end;
{Live}
setcolor(14);
if q[y,i].ao[x]='l' then begin
rectangle(30*x-6,30*y-23,30*x-7,30*y-24);
rectangle(30*x-13,30*y-23,30*x-14,30*y-24);
rectangle(30*x-3,30*y-9,30*x-17,30*y-20);
rectangle(30*x-3,30*y-10,30*x-0,30*y-18);
rectangle(30*x-20,30*y-10,30*x-17,30*y-18);
rectangle(30*x-2,30*y-9,30*x-9,30*y-6);
rectangle(30*x-11,30*y-9,30*x-18,30*y-6);
rectangle(30*x-1,30*y-4,30*x-10,30*y-6);
rectangle(30*x-10,30*y-4,30*x-19,30*y-6);
line(30*x-1,30*y-20,30*x-19,30*y-20);
ellipse(30*x-10,30*y-20,0,180,9,8);
end;
{Kraty}
setcolor(11);
if q[y,i].ao[x]='z' then begin
rectangle(30*x,30*y-1,30*x-4,30*y-29);
rectangle(30*x-16,30*y-1,30*x-20,30*y-29);
rectangle(30*x-12,30*y-1,30*x-8,30*y-29);
rectangle(30*x+4,30*y-5,30*x-24,30*y-9);
rectangle(30*x+4,30*y-13,30*x-24,30*y-17);
rectangle(30*x+4,30*y-21,30*x-24,30*y-25);
rectangle(30*x+4,30*y-1,30*x-24,30*y-29);
end;
{Dzwi}
if (q[y,i].ao[x]='2') or (q[y,i].ao[x]='3') or
(q[y,i].ao[x]='4') or (q[y,i].ao[x]='5') then begin
if q[y,i].ao[x]='2' then setcolor(13);
if q[y,i].ao[x]='3' then setcolor(14);
if q[y,i].ao[x]='4' then setcolor(12);
if q[y,i].ao[x]='5' then setcolor(15);
rectangle(30*x-5,30*y-21,30*x-15,30*y-16);
ellipse(30*x-10,30*y-17,0,180,12,10);
line(30*x+2,30*y-3,30*x+2,30*y-17);
line(30*x-22,30*y-3,30*x-22,30*y-17);
line(30*x-18,30*y-3,30*x-18,30*y-24);
line(30*x-14,30*y-3,30*x-14,30*y-16);
line(30*x-10,30*y-3,30*x-10,30*y-16);
line(30*x-6,30*y-3,30*x-6,30*y-16);
line(30*x-14,30*y-26,30*x-14,30*y-21);
line(30*x-10,30*y-26,30*x-10,30*y-21);
line(30*x-6,30*y-26,30*x-6,30*y-21);
line(30*x-2,30*y-3,30*x-2,30*y-24);
line(30*x-22,30*y-3,30*x+2,30*y-3);
end;
{TELEPORT-i}
if (q[y,i].ao[x]='G') or (q[y,i].ao[x]='H')
or (q[y,i].ao[x]='I') or (q[y,i].ao[x]='J')
or (q[y,i].ao[x]='K') or (q[y,i].ao[x]='L')
or (q[y,i].ao[x]='M') or (q[y,i].ao[x]='N') then begin
setcolor(2);
rectangle(30*x+4,30*y-1,30*x-24,30*y-29);
rectangle(30*x+1,30*y-1,30*x-21,30*y-29);
end;
{TELEPORT}
if (q[y,i].ao[x]='A') or (q[y,i].ao[x]='B')
or (q[y,i].ao[x]='C') or (q[y,i].ao[x]='D') or
(q[y,i].ao[x]='E') or (q[y,i].ao[x]='F') then begin
if q[y,i].ao[x]='A' then begin x02:=x;y02:=y;setcolor(14);end;
if q[y,i].ao[x]='B' then begin x03:=x;y03:=y;setcolor(14);end;
if q[y,i].ao[x]='C' then begin x04:=x;y04:=y;setcolor(11);end;
if q[y,i].ao[x]='D' then begin x05:=x;y05:=y;setcolor(11);end;
if q[y,i].ao[x]='E' then begin x06:=x;y06:=y;setcolor(13);end;
if q[y,i].ao[x]='F' then begin x07:=x;y07:=y;setcolor(13);end;
rectangle(30*x+3,30*y-5,30*x-23,30*y-2);
ellipse(30*x-10,30*y-5,0,180,12,21);
ellipse(30*x-10,30*y-5,0,180,12,18);
ellipse(30*x-10,30*y-5,0,180,12,15);
ellipse(30*x-10,30*y-5,0,180,12,12);
ellipse(30*x-10,30*y-5,0,180,12,9);
ellipse(30*x-10,30*y-5,0,180,12,6);
end;
{Klucze}
if (q[y,i].ao[x]='6') or (q[y,i].ao[x]='7') or
(q[y,i].ao[x]='8') or (q[y,i].ao[x]='9') then begin
if q[y,i].ao[x]='6' then setcolor(13);
if q[y,i].ao[x]='7' then setcolor(14);
if q[y,i].ao[x]='8' then setcolor(12);
if q[y,i].ao[x]='9' then setcolor(15);
rectangle(30*x-8,30*y-13,30*x-12,30*y-3);
rectangle(30*x-16,30*y-3,30*x-12,30*y-7);
circle(30*x-10,30*y-20,7);
circle(30*x-10,30*y-20,3);
end;
setcolor(7);
{Sruby}
if q[y,i].ao[x]='t' then begin
rectangle(30*x-6,30*y-3,30*x-14,30*y-19);
rectangle(30*x+0,30*y-25,30*x-20,30*y-19);
line(30*x-6,30*y-5,30*x-14,30*y-7);
line(30*x-6,30*y-8,30*x-14,30*y-10);
line(30*x-6,30*y-11,30*x-14,30*y-13);
line(30*x-6,30*y-14,30*x-14,30*y-16);
end;
{Bomby}
setcolor(12);
if q[y,i].ao[x]='o' then begin
circle(30*x-10,30*y-11,10);
ellipse(30*x-0,30*y-21,130,180,10,10);
{SetFillStyle(1,12);
floodfill(30*x-10,30*y-11,12);}
end;
{Robot}
if q[y,i].ao[x]='r' then begin
xr:=x;yr:=y;
q[yr,i].ao[xr]:=' ';
end;
{Statek}
setcolor(14);
if q[y,i].ao[x]='k' then begin
xk:=x;yk:=y;
ellipse(30*x-10,30*y-11,0,360,14,5);
ellipse(30*x-10,30*y-11,0,360,11,5);
ellipse(30*x-10,30*y-11,0,360,8,5);
ellipse(30*x-10,30*y-11,0,360,5,5);
ellipse(30*x-10,30*y-11,0,360,2,5);
ellipse(30*x-10,30*y-16,0,180,6,5);
line(30*x+3,30*y-11,30*x-23,30*y-11);
end;
{Bloki}
if q[y,i].ao[x]='b' then begin
setcolor(2);
rectangle(3+30*x,30*y-2,30*x-23,30*y-28);
line(30*x-10,30*y-2,30*x-10,30*y-28);
line(3+30*x,30*y-15,30*x-23,30*y-15);
end;
if (yy=0) and (x=21-xx) then yy:=1;
if (yy=1) and (y=13-xx) then yy:=2;
if (yy=2) and (x=1+xx) then yy:=3;
if (yy=3) and (y=1+xx) then begin yy:=0;xx:=xx+1;end;
if (x=7) and (y=7) then yy:=4;
case yy of
0:x:=x+1;
1:y:=y+1;
2:x:=x-1;
3:y:=y-1;
end;
until yy=4;
{mCzas}
setcolor(white);
SetTextStyle(0, 0, 0);
if diff.tim then
rectangle(620,459,620-cz,479);
if diff.tim then
outtextxy(590,448,'TIME');
outtextxy(35,400,'LEVEL');
outtextxy(565,400,'KEYS');
outtextxy(155,400,'SCORE');
outtextxy(293,400,'LIVES');
outtextxy(380,400,'BOMBS');
outtextxy(470,400,'SCREW');
setcolor(13);
if diff.tim then
for xx:=620-cz+1 to 620-q[1,i].sxx do
line(xx,460,xx,478);
goto 1;
repeat
{aRobot}
setcolor(13);
if (key=#80) or (key=#77) or (key=#75) or (key=#72) then
kk:=key;
if (kk=#80) or (kk=#77) then
rectangle(30*xr-6,30*yr-23,30*xr-7,30*yr-24);
if (kk=#80) or (kk=#75) then
rectangle(30*xr-13,30*yr-23,30*xr-14,30*yr-24);
if (kk=#75) or (kk=#77) then begin
rectangle(30*xr-5,30*yr-9,30*xr-15,30*yr-20);
rectangle(30*xr-8,30*yr-11,30*xr-12,30*yr-17);
rectangle(30*xr-6,30*yr-9,30*xr-14,30*yr-6);
rectangle(30*xr-5,30*yr-4,30*xr-15,30*yr-6);
end
else begin rectangle(30*xr-3,30*yr-9,30*xr-17,30*yr-20);
rectangle(30*xr-3,30*yr-10,30*xr-0,30*yr-18);
rectangle(30*xr-20,30*yr-10,30*xr-17,30*yr-18);
rectangle(30*xr-2,30*yr-9,30*xr-9,30*yr-6);
rectangle(30*xr-11,30*yr-9,30*xr-18,30*yr-6);
rectangle(30*xr-1,30*yr-4,30*xr-10,30*yr-6);
rectangle(30*xr-10,30*yr-4,30*xr-19,30*yr-6);
end;
line(30*xr-1,30*yr-20,30*xr-19,30*yr-20);
ellipse(30*xr-10,30*yr-20,0,180,9,8);
{Czas}
repeat
GetTime(hx,mi,sx,hund);
if ssxx<>sx then begin
q[1,i].sxx:=q[1,i].sxx-1;
setcolor(13);
if diff.tim then
line(620-q[1,i].sxx,460,620-q[1,i].sxx,478);
end;
{Wybuch}
if (bo=true) and (q[1,i].sxx=sxs) then begin
bo:=false;
xx:=xo-1;
yy:=yo-1;
q[yo,i].ao[xo]:=' ';
setcolor(1);
for q1:=1 to 14 do
circle(30*xo-10,30*yo-15,q1);
setcolor(0);
for q1:=1 to 29 do
line(30*xo+4,30*yo-30+q1,30*xo-24,30*yo-30+q1);
for qq:=1 to 9 do begin
case qq of
2:xx:=xx+1;
3:xx:=xx+1;
4:yy:=yy+1;
5:xx:=xx-1;
6:xx:=xx-1;
7:yy:=yy+1;
8:xx:=xx+1;
9:xx:=xx+1;
end;
if (q[yy,i].ao[xx]='z') or (q[yy,i].ao[xx]='b') or (q[yy,i].ao[xx]='o')
or (yy=yr) and (xx=xr) then begin
pkt:=pkt+25;
q[yy,i].ao[xx]:=' ';
for q2:=1 to 5 do begin
setcolor(10+q2);
for q1:=1 to 14 do
circle(30*xx-10,30*yy-15,q1);
end;
setcolor(0);
for q1:=1 to 29 do
line(30*xx+4,30*yy-30+q1,30*xx-24,30*yy-30+q1);
end;
if (yy=yr) and (xx=xr) then boo:=true;
end;
for qq:=1 to 5 do begin
if diff.so then
sound(10*qq);
delay(5+(qq*3));
nosound;
end;
end;
if diff.tim then
if q[1,i].sxx=1 then boo:=true;
ssxx:=sx;
until keypressed or boo;
if boo then else
key:=readkey;
{0Robot}
setcolor(0);
if (kk=#80) or (kk=#77) or bo then
rectangle(30*xr-6,30*yr-23,30*xr-7,30*yr-24);
if (kk=#80) or (kk=#75) or bo then
rectangle(30*xr-13,30*yr-23,30*xr-14,30*yr-24);
if (kk=#75) or (kk=#77)  then begin
rectangle(30*xr-5,30*yr-9,30*xr-15,30*yr-20);
rectangle(30*xr-8,30*yr-11,30*xr-12,30*yr-17);
rectangle(30*xr-6,30*yr-9,30*xr-14,30*yr-6);
rectangle(30*xr-5,30*yr-4,30*xr-15,30*yr-6);
end
else begin rectangle(30*xr-3,30*yr-9,30*xr-17,30*yr-20);
rectangle(30*xr-3,30*yr-10,30*xr-0,30*yr-18);
rectangle(30*xr-20,30*yr-10,30*xr-17,30*yr-18);
rectangle(30*xr-2,30*yr-9,30*xr-9,30*yr-6);
rectangle(30*xr-11,30*yr-9,30*xr-18,30*yr-6);
rectangle(30*xr-1,30*yr-4,30*xr-10,30*yr-6);
rectangle(30*xr-10,30*yr-4,30*xr-19,30*yr-6);
end;
line(30*xr-1,30*yr-20,30*xr-19,30*yr-20);
ellipse(30*xr-10,30*yr-20,0,180,9,8);
{Kursory}
case key of
#80:yr:=yr+1;
#72:yr:=yr-1;
#75:xr:=xr-1;
#77:xr:=xr+1;
end;
if key=#12 then begin yr:=yk;xr:=xk;tt:=0;end;
{Strzal}
if (key=#13) and (q[1,i].so>0) and (bo=false) then begin
xx:=xr;yy:=yr;
setcolor(13);
rectangle(30*xr-6,30*yr-23,30*xr-7,30*yr-24);
rectangle(30*xr-13,30*yr-23,30*xr-14,30*yr-24);
rectangle(30*xr-3,30*yr-9,30*xr-17,30*yr-20);
rectangle(30*xr-3,30*yr-10,30*xr-0,30*yr-18);
rectangle(30*xr-20,30*yr-10,30*xr-17,30*yr-18);
rectangle(30*xr-2,30*yr-9,30*xr-9,30*yr-6);
rectangle(30*xr-11,30*yr-9,30*xr-18,30*yr-6);
rectangle(30*xr-1,30*yr-4,30*xr-10,30*yr-6);
rectangle(30*xr-10,30*yr-4,30*xr-19,30*yr-6);
line(30*xr-1,30*yr-20,30*xr-19,30*yr-20);
ellipse(30*xr-10,30*yr-20,0,180,9,8);
repeat
GetTime(hx,mi,sx,hund);
if ssxx<>sx then begin
q[1,i].sxx:=q[1,i].sxx-1;
setcolor(13);
if diff.tim then
line(620-q[1,i].sxx,460,620-q[1,i].sxx,478);
end;
if diff.tim then
if q[1,i].sxx=1 then boo:=true;
ssxx:=sx;
until keypressed or boo;
kk:=readkey;
kkk:=readkey;
case kkk of
#80:yy:=yr+1;
#72:yy:=yr-1;
#75:xx:=xr-1;
#77:xx:=xr+1;
end;
if (kkk<>#80) and (kkk<>#72) and (kkk<>#75) and (kkk<>#77) then else
if (q[yy,i].ao[xx]=' ') and (bo=false) then begin
q[yy,i].ao[xx]:='1';
q[1,i].so:=q[1,i].so-1;
GetTime(hx,mi,sx,hund);
sxs:=q[1,i].sxx-2;
bo:=true;
yo:=yy;xo:=xx;
setcolor(0);
for q1:=1 to 29 do
line(30*xr+4,30*yo-30+q1,30*xr-24,30*yr-30+q1);
setcolor(12);
circle(30*xx-10,30*yy-11,10);
ellipse(30*xx-0,30*yy-21,130,180,10,10);
end;
setcolor(0);
rectangle(30*xr-6,30*yr-23,30*xr-7,30*yr-24);
rectangle(30*xr-13,30*yr-23,30*xr-14,30*yr-24);
end;

yy:=0;
xx:=0;
yx:=0;
xy:=0;
{ESC}
if key=#27 then boo:=true;
if key=#17 then begin li:=1;boo:=true;end;
if (key='s') or (key='S') then
if diff.so then diff.so:=false else diff.so:=true;
{teleport-i}
if bb then else
if bo then else
if (q[yr,i].ao[xr]='G') or (q[yr,i].ao[xr]='H')
or (q[yr,i].ao[xr]='I') or (q[yr,i].ao[xr]='J')
or (q[yr,i].ao[xr]='K') or (q[yr,i].ao[xr]='L')
or (q[yr,i].ao[xr]='M') or (q[yr,i].ao[xr]='N') then
if bb1=false then begin
bb1:=true;
bb:=true;
q[1,i+1].sxx:=q[1,i].sxx;
q[1,i+1].so:=q[1,i].so;
i:=i+1;
goto 2;
end else
if bb1 then begin
bb1:=false;
bb:=true;
q[1,i-1].sxx:=q[1,i].sxx;
q[1,i-1].so:=q[1,i].so;
i:=i-1;
goto 2;
end;
bb:=false;
{_Cofniecie ruchu}
if (q[yr,i].ao[xr]='z') or (q[yr,i].ao[xr]='1') or (q[yr,i].ao[xr]='k') and (tt<>0) then begin
case key of
#80:yr:=yr-1;
#72:yr:=yr+1;
#75:xr:=xr+1;
#77:xr:=xr-1;
end;
bb:=true;
end;
{teleport}
for qq:=1 to 2 do
if (q[yr,i].ao[xr]='A') or (q[yr,i].ao[xr]='B')
or (q[yr,i].ao[xr]='C') or (q[yr,i].ao[xr]='D')
or (q[yr,i].ao[xr]='E') or (q[yr,i].ao[xr]='F') then begin
if (xr=x02) and (yr=y02) then begin xr:=x03;yr:=y03;end ELSE
if (xr=x03) and (yr=y03) then begin xr:=x02;yr:=y02;end;
if (xr=x04) and (yr=y04) then begin xr:=x05;yr:=y05;end ELSE
if (xr=x05) and (yr=y05) then begin xr:=x04;yr:=y04;end;
if (xr=x06) and (yr=y06) then begin xr:=x07;yr:=y07;end ELSE
if (xr=x07) and (yr=y07) then begin xr:=x06;yr:=y06;end;
if (qq=1) or (qq=3) then
case key of
#80:yr:=yr+1;
#72:yr:=yr-1;
#75:xr:=xr-1;
#77:xr:=xr+1;
end
else
case key of
#80:yr:=yr-1;
#72:yr:=yr+1;
#75:xr:=xr+1;
#77:xr:=xr-1;
end;
if (q[yr,i].ao[xr]='b') then begin
x1:=xr;y1:=yr;
if (key=#80) then if (q[yr+1,i].ao[xr]=' ') then else yr:=yr-1;
if (key=#72) then if (q[yr-1,i].ao[xr]=' ') then else yr:=yr+1;
if (key=#75) then if (q[yr,i].ao[xr-1]=' ') then else xr:=xr+1;
if (key=#77) then if (q[yr,i].ao[xr+1]=' ') then else xr:=xr-1;
end;
coo:=false;
if (q[yr,i].ao[xr]='2') or (q[yr,i].ao[xr]='3') or
(q[yr,i].ao[xr]='4') or (q[yr,i].ao[xr]='5') then begin
if (q[yr,i].ao[xr]='2') then if (k2) then else coo:=true;
if (q[yr,i].ao[xr]='3') then if (k3) then else coo:=true;
if (q[yr,i].ao[xr]='4') then if (k4) then else coo:=true;
if (q[yr,i].ao[xr]='5') then if (k5) then else coo:=true;
end;

if (coo) or (q[yr,i].ao[xr]='z') or (q[yr,i].ao[xr]='1') or (q[yr,i].ao[xr]='k') and (tt<>0) then
case key of
#80:yr:=yr-1;
#72:yr:=yr+1;
#75:xr:=xr+1;
#77:xr:=xr-1;
end;
end;
{_Dzwi}
if (q[yr,i].ao[xr]='2') or (q[yr,i].ao[xr]='3') or
(q[yr,i].ao[xr]='4') or (q[yr,i].ao[xr]='5') then begin
coo:=false;
if (q[yr,i].ao[xr]='2') then if (k2) then q[yr,i].ao[xr]:=' ' else coo:=true;
if (q[yr,i].ao[xr]='3') then if (k3) then q[yr,i].ao[xr]:=' ' else coo:=true;
if (q[yr,i].ao[xr]='4') then if (k4) then q[yr,i].ao[xr]:=' ' else coo:=true;
if (q[yr,i].ao[xr]='5') then if (k5) then q[yr,i].ao[xr]:=' ' else coo:=true;
if coo=true then
case key of
#80:yr:=yr-1;
#72:yr:=yr+1;
#75:xr:=xr+1;
#77:xr:=xr-1;
end;
if coo=false then begin
if diff.so then
sound(91);
delay(130);
nosound;
setcolor(0);
rectangle(30*xr-5,30*yr-21,30*xr-15,30*yr-16);
ellipse(30*xr-10,30*yr-17,0,180,12,10);
line(30*xr+2,30*yr-3,30*xr+2,30*yr-17);
line(30*xr-22,30*yr-3,30*xr-22,30*yr-17);
line(30*xr-18,30*yr-3,30*xr-18,30*yr-24);
line(30*xr-14,30*yr-3,30*xr-14,30*yr-16);
line(30*xr-10,30*yr-3,30*xr-10,30*yr-16);
line(30*xr-6,30*yr-3,30*xr-6,30*yr-16);
line(30*xr-14,30*yr-26,30*xr-14,30*yr-21);
line(30*xr-10,30*yr-26,30*xr-10,30*yr-21);
line(30*xr-6,30*yr-26,30*xr-6,30*yr-21);
line(30*xr-2,30*yr-3,30*xr-2,30*yr-24);
line(30*xr-22,30*yr-3,30*xr+2,30*yr-3);
pkt:=pkt+50;
end;
end;
{_Bloki}
if (q[yr,i].ao[xr]='b') then begin
setcolor(0);
rectangle(3+30*xr,30*yr-2,30*xr-23,30*yr-28);
line(30*xr-10,30*yr-2,30*xr-10,30*yr-28);
line(3+30*xr,30*yr-15,30*xr-23,30*yr-15);
x1:=xr;y1:=yr;
if (key=#80) then if (q[yr+1,i].ao[xr]=' ') then y1:=yr+1 else yr:=yr-1;
if (key=#72) then if (q[yr-1,i].ao[xr]=' ') then y1:=yr-1 else yr:=yr+1;
if (key=#75) then if (q[yr,i].ao[xr-1]=' ') then x1:=xr-1 else xr:=xr+1;
if (key=#77) then if (q[yr,i].ao[xr+1]=' ') then x1:=xr+1 else xr:=xr-1;
q[y1,i].ao[x1]:='b';
q[yr,i].ao[xr]:=' ';
if diff.so then
sound(191);
delay(30);
nosound;
setcolor(2);
rectangle(3+30*x1,30*y1-2,30*x1-23,30*y1-28);
line(30*x1-10,30*y1-2,30*x1-10,30*y1-28);
line(3+30*x1,30*y1-15,30*x1-23,30*y1-15);
end;

{_mSrubki}
if  (q[yr,i].ao[xr]='t') then begin
q[yr,i].ao[xr]:=' ';
tt:=tt-1;
setcolor(0);
rectangle(30*xr-6,30*yr-3,30*xr-14,30*yr-19);
rectangle(30*xr+0,30*yr-25,30*xr-20,30*yr-19);
line(30*xr-6,30*yr-5,30*xr-14,30*yr-7);
line(30*xr-6,30*yr-8,30*xr-14,30*yr-10);
line(30*xr-6,30*yr-11,30*xr-14,30*yr-13);
line(30*xr-6,30*yr-14,30*xr-14,30*yr-16);
if diff.so then
sound(891);
delay(60);
nosound;
pkt:=pkt+150;
end;
{_Klucze}
if (q[yr,i].ao[xr]='6') or (q[yr,i].ao[xr]='7') or
(q[yr,i].ao[xr]='8') or(q[yr,i].ao[xr]='9') then begin
case q[yr,i].ao[xr] of
'6':k2:=true;
'7':k3:=true;
'8':k4:=true;
'9':k5:=true;
end;
setcolor(0);
rectangle(30*xr-8,30*yr-13,30*xr-12,30*yr-3);
rectangle(30*xr-16,30*yr-3,30*xr-12,30*yr-7);
circle(30*xr-10,30*yr-20,7);
circle(30*xr-10,30*yr-20,3);
q[yr,i].ao[xr]:=' ';
if diff.so then
sound(501);
delay(10);
nosound;
pkt:=pkt+75;
end;
{_Bomby}
if q[yr,i].ao[xr]='o' then begin
q[yr,i].ao[xr]:=' ';
q[1,i].so:=q[1,i].so+1;
setcolor(0);
circle(30*xr-10,30*yr-11,10);
ellipse(30*xr-0,30*yr-21,130,180,10,10);
if diff.so then
sound(91);
delay(50);
nosound;
pkt:=pkt+65;
end;
{1000}
setcolor(0);
if q[yr,i].ao[xr]='p' then begin
rectangle(4+30*xr,30*yr-1,30*xr-24,30*yr-29);
SetTextStyle(2, 0, 0);
outtextxy(30*xr-21,30*yr-21,'1000');
q[yr,i].ao[xr]:=' ';
if diff.so then
sound(591);
delay(20);
nosound;
pkt:=pkt+1000;
end;
{500}
setcolor(0);
if q[yr,i].ao[xr]='q' then begin
rectangle(4+30*xr,30*yr-1,30*xr-24,30*yr-29);
SetTextStyle(2, 0, 0);
outtextxy(30*xr-18,30*yr-21,'500');
q[yr,i].ao[xr]:=' ';
if diff.so then
sound(591);
delay(20);
nosound;
pkt:=pkt+500;
end;
{_Live}
if q[yr,i].ao[xr]='l' then begin
q[yr,i].ao[xr]:=' ';
li:=li+1;
setcolor(0);
rectangle(30*xr-6,30*yr-23,30*xr-7,30*yr-24);
rectangle(30*xr-13,30*yr-23,30*xr-14,30*yr-24);
rectangle(30*xr-3,30*yr-9,30*xr-17,30*yr-20);
rectangle(30*xr-3,30*yr-10,30*xr-0,30*yr-18);
rectangle(30*xr-20,30*yr-10,30*xr-17,30*yr-18);
rectangle(30*xr-2,30*yr-9,30*xr-9,30*yr-6);
rectangle(30*xr-11,30*yr-9,30*xr-18,30*yr-6);
rectangle(30*xr-1,30*yr-4,30*xr-10,30*yr-6);
rectangle(30*xr-10,30*yr-4,30*xr-19,30*yr-6);
line(30*xr-1,30*yr-20,30*xr-19,30*yr-20);
ellipse(30*xr-10,30*yr-20,0,180,9,8);
end;
{Score}
b3:=false;
if (b2=true) and (bb1=true) then b3:=true;
if (b2=false) and (bb1=false) then b3:=true;
{xr:=xk;
yr:=yk;
tt:=0;}
1:score;
until (b3=false) and (xr=xk) and (yr=yk) and (tt=-1) or boo;
if bb1 then i:=i-1;
if boo then begin
li:=li-1;
plan;
end
else begin
le:=le+1;
if bb1 then i:=i+1 else
i:=i+q[3,i].so;
end;
if (boo=false) and (li>0) or (li=0) then begin
SetViewPort(185, 150, 455 , 210 , ClipOn);
clearviewport;
SetViewPort(0, 0, GetMaxX , GetMaxY , ClipOn);
setcolor(11);
SetTextStyle(1, 0, 0);
if li=0 then
outtextxy(235,160,'GAME OVER') else
if (li>0) and (boo=false) then
outtextxy(193,160,'LEVEL COMPLETE');
kkk:=readkey;
end;

bb1:=false;
if boo then else begin
if q[4,i].so=1 then save;
end;
until (li=0) or (xr=xk) and (yr=yk) and (tt=-1) and (i=q[5,1].so+1);
t1:=1;
wpis;
{cleardevice;}
end;
procedure score;{..............SCORE..........}
begin
setcolor(13);
rectangle(343-6,447-23,343-7,447-24);
rectangle(343-13,447-23,343-14,447-24);
rectangle(343-3,447-9,343-17,447-20);
rectangle(343-3,447-10,343-0,447-18);
rectangle(343-20,447-10,343-17,447-18);
rectangle(343-2,447-9,343-9,447-6);
rectangle(343-11,447-9,343-18,447-6);
rectangle(343-1,447-4,343-10,447-6);
rectangle(343-10,447-4,343-19,447-6);
line(343-1,447-20,343-19,447-20);
ellipse(343-10,447-20,0,180,9,8);
setcolor(12);
circle(430-10,445-11,10);
ellipse(430-0,445-21,130,180,10,10);
setcolor(7);
rectangle(520-6,445-3,520-14,445-19);
rectangle(520+0,445-25,520-20,445-19);
line(520-6,445-5,520-14,445-7);
line(520-6,445-8,520-14,445-10);
line(520-6,445-11,520-14,445-13);
line(520-6,445-14,520-14,445-16);
t1:=13;
for qq:=1 to 4 do begin
setcolor(0);
if (qq=1) and k2 then setcolor(13);
if (qq=2) and k3 then setcolor(14);
if (qq=3) and k4 then setcolor(12);
if (qq=4) and k5 then setcolor(15);

rectangle(487+5*t1,429,483+5*t1,439);
rectangle(479+5*t1,439,483+5*t1,435);
circle(485+5*t1,422,7);
circle(485+5*t1,422,3);
t1:=t1+4;
end;
SetTextStyle(0,0,0);
if (xr=xk) and (yr=yk) and (tt=0) and (b3=false) then begin
setcolor(0);
outtextxy(155,400,'SCORE');
setcolor(14);
outtextxy(155,400,'BONUS');
end;
repeat
if (xr=xk) and (yr=yk) and (tt=0) and (b3=false) then begin
if q[2,i].so>0 then begin q[2,i].so:=q[2,i].so-25;
if diff.so then
sound(21);
delay(20);
nosound;
pkt:=pkt+25;end;
if (q[2,i].so=0) then begin
setcolor(0);
outtextxy(155,400,'BONUS');
setcolor(14);
if diff.tim then
outtextxy(137,400,'TIME-BONUS');
q[2,i].so:=-1;
end;
if diff.tim then begin
if (q[2,i].so=-1) and (q[1,i].sxx>0) then begin
q[1,i].sxx:=q[1,i].sxx-1;
setcolor(13);
line(620-q[1,i].sxx,460,620-q[1,i].sxx,478);
if diff.so then
sound(391);
delay(5);
nosound;
pkt:=pkt+10;end; end else if (q[2,i].so=-1) then tt:=-1;
end;
if (q[2,i].so=-1) and (q[1,i].sxx=1) then tt:=-1;
if pkt>=10000 then begin pkt1:=pkt1+1;pkt:=pkt-10000;end;
if li>99 then li:=99;
if q[1,i].so>99 then q[1,i].so:=99;
for qq:=0 to 20 do begin
q1:=6;q2:=6;q3:=6;q4:=6;q5:=6;q6:=6;q7:=6;
case qq of
20:qq1:=(tt div 1)-(tt div 10)*10;
19:qq1:=(tt div 10)-(tt div 100)*10;
16:qq1:=(q[1,i].so div 1)-(q[1,i].so div 10)*10;
15:qq1:=(q[1,i].so div 10)-(q[1,i].so div 100)*10;
12:qq1:=((li-1) div 1)-((li-1) div 10)*10;
11:qq1:=((li-1) div 10)-((li-1) div 100)*10;
9:qq1:=(pkt div 1)-(pkt div 10)*10;
8:qq1:=(pkt div 10)-(pkt div 100)*10;
7:qq1:=(pkt div 100)-(pkt div 1000)*10;
6:qq1:=(pkt div 1000)-(pkt div 10000)*10;
5:qq1:=(pkt1 div 1)-(pkt1 div 10)*10;
4:qq1:=(pkt1 div 10)-(pkt1 div 100)*10;
3:qq1:=(pkt1 div 100)-(pkt1 div 1000)*10;
1:qq1:=(le div 1)-(le div 10)*10;
0:qq1:=(le div 10)-(le div 100)*10;

end;
if (qq=2) or (qq=10) or (qq=13) or (qq=14) or (qq=17) or (qq=18) then else begin
if qq1=9 then begin q1:=10;q2:=10;q3:=10;q4:=10;q6:=10;q7:=10;end;
if qq1=8 then begin q1:=10;q2:=10;q3:=10;q4:=10;q5:=10;q6:=10;q7:=10;end;
if qq1=7 then begin q1:=10;q3:=10;q6:=10;end;
if qq1=6 then begin q1:=10;q2:=10;q4:=10;q5:=10;;q6:=10;q7:=10;end;
if qq1=5 then begin q1:=10;q2:=10;q4:=10;q6:=10;q7:=10;end;
if qq1=4 then begin q2:=10;q3:=10;q4:=10;q6:=10;end;
if qq1=3 then begin q1:=10;q3:=10;q4:=10;q6:=10;q7:=10;end;
if qq1=2 then begin q1:=10;q3:=10;q4:=10;q5:=10;q7:=10;end;
if qq1=1 then begin q3:=10;q6:=10;end;
if (le<10) and (qq=0) or (tt<10) and (qq=19) or (li<10) and (qq=11) or
(q[1,i].so<10) and (qq=15) or (pkt<1000) and (qq=6) and (pkt1=0) or
(pkt<10) and (qq=8) and (pkt1=0) or (pkt<100) and (qq=7) and (pkt1=0) or
(pkt<10000) and (qq=5) and (pkt1=0) or (pkt1=0) and (qq=5) or (pkt1<10) and (qq=4)
or (pkt1<100) and (qq=3) then else
if qq1=0 then begin q1:=10;q2:=10;q3:=10;q5:=10;q6:=10;q7:=10;end;
setcolor(q1);
rectangle(36+22*qq,415,48+22*qq,416);
setcolor(q2);
rectangle(34+22*qq,417,35+22*qq,429);
setcolor(q3);
rectangle(49+22*qq,417,50+22*qq,429);
setcolor(q4);
rectangle(36+22*qq,430,48+22*qq,431);
setcolor(q5);
rectangle(34+22*qq,432,35+22*qq,444);
setcolor(q6);
rectangle(49+22*qq,432,50+22*qq,444);
setcolor(q7);
rectangle(36+22*qq,445,48+22*qq,446);
end;
end;
until (xr<>xk) or (yr<>yk) or (tt<>0) or (b3=true) ;
end;
procedure high;{.................HIGH.SCORES.................}
begin
setcolor(7);
OutTextxy(231,151,'High scores');
OutTextxy(200,441,'Back to menu');
setcolor(8);
OutTextxy(232,150,'High scores');
setcolor(11);
OutTextxy(201,440,'Back to menu');
  SetTextStyle(2, 0, 7);
setcolor(7);
OutTextxy(170,207,'NAME');
OutTextxy(369,207,'SCORE');
OutTextxy(461,207,'LEVEL');
setcolor(11);
OutTextxy(172,205,'NAME');
OutTextxy(371,205,'SCORE');
OutTextxy(463,205,'LEVEL');

setcolor(11);
for qq:=1 to 10 do begin
op(100,true);
case qq of
1:ke:=' 1.';
2:ke:=' 2.';
3:ke:=' 3.';
4:ke:=' 4.';
5:ke:=' 5.';
6:ke:=' 6.';
7:ke:=' 7.';
8:ke:=' 8.';
9:ke:=' 9.';
10:ke:='10.';
end;
setcolor(7);
outtextxy(48,212+20*qq,ke);
setcolor(13);
outtextxy(50,210+20*qq,ke);
setcolor(7);
outtextxy(88,212+20*qq,hi[qq].naz);
setcolor(11);
outtextxy(90,210+20*qq,hi[qq].naz);
le:=hi[qq].lev;
pkt:=hi[qq].pt1;
pkt1:=hi[qq].pt2;
for xx:=1 to 13 do begin
case xx of
13:qq1:=(le div 1)-(le div 10)*10;
12:qq1:=(le div 10)-(le div 100)*10;
7:qq1:=(pkt div 1)-(pkt div 10)*10;
6:qq1:=(pkt div 10)-(pkt div 100)*10;
5:qq1:=(pkt div 100)-(pkt div 1000)*10;
4:qq1:=(pkt div 1000)-(pkt div 10000)*10;
3:qq1:=(pkt1 div 1)-(pkt1 div 10)*10;
2:qq1:=(pkt1 div 10)-(pkt1 div 100)*10;
1:qq1:=(pkt1 div 100)-(pkt1 div 1000)*10;
end;
case qq1 of
0:key:='0';
1:key:='1';
2:key:='2';
3:key:='3';
4:key:='4';
5:key:='5';
6:key:='6';
7:key:='7';
8:key:='8';
9:key:='9';
end;
if (xx>=8) and (xx<=11) then key:=' ';
setcolor(7);
outtextxy(348+xx*11,212+20*qq,key);
setcolor(11);
outtextxy(350+xx*11,210+20*qq,key);
end;
end;
t1:=7;
repeat
repeat
op(200,true);
setcolor(0);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
tt:=tt+1;
if tt=20 then tt:=1;
setcolor(11);
line(180,215+35*t1,165,215+35*t1);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
{end;}
until keypressed;
setcolor(0);
line(180,215+35*t1,160,215+35*t1);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
key:=readkey;
until key=#13;
if diff.so then
sound(391);
delay(5);
nosound;
t1:=3;
ClearViewPort;
end;
procedure save;{..............SAVE.GAME........}
begin
 SetTextStyle(2, 0, 7);
SetViewPort(270, 400, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 450, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 0, GetMaxX , GetMaxY , ClipOn);
bb1:=true;
setcolor(13);
outtextxy(280,400,'   Save game ?');
repeat
setcolor(7);
if bb1=true then setcolor(14);
outtextxy(280,420,'     Yes');
setcolor(7);
if bb1=false then setcolor(14);
outtextxy(280,420,'          No');
key:=readkey;
if (key=#77) and bb1 then bb1:=false;
if (key=#75) and (bb1=false) then bb1:=true;
until key=#13;
if bb1=false then else
begin
SetViewPort(270, 400, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 450, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 0, GetMaxX , GetMaxY , ClipOn);
setcolor(13);
outtextxy(280,400,'Select place');
xy:=1;
repeat
setcolor(13);
case xy of
1:outtextxy(280,420,'1.');
2:outtextxy(280,420,'2.');
3:outtextxy(280,420,'3.');
4:outtextxy(280,420,'4.');
5:outtextxy(280,420,'5.');
6:outtextxy(280,420,'6.');
end;
setcolor(14);
outtextxy(300,420,sa[xy].naz);
key:=readkey;
setcolor(0);
case xy of
1:outtextxy(280,420,'1.');
2:outtextxy(280,420,'2.');
3:outtextxy(280,420,'3.');
4:outtextxy(280,420,'4.');
5:outtextxy(280,420,'5.');
6:outtextxy(280,420,'6.');
end;
outtextxy(300,420,sa[xy].naz);
case key of
#80:xy:=xy+1;
#72:xy:=xy-1;
end;
if xy<=0 then xy:=6;
if xy>=7 then xy:=1;
until key=#13;
setcolor(13);
case xy of
1:outtextxy(280,420,'1.');
2:outtextxy(280,420,'2.');
3:outtextxy(280,420,'3.');
4:outtextxy(280,420,'4.');
5:outtextxy(280,420,'5.');
6:outtextxy(280,420,'6.');
end;
setcolor(0);
outtextxy(280,400,'Select place');
outtextxy(300,420,sa[xy].naz);
setcolor(13);
outtextxy(280,400,'Enter game name');
qq:=0;
sa[xy].naz:='';
repeat
qq:=qq+1;
setcolor(14);
outtextxy(300,420,sa[xy].naz+#178);
if qq=11 then begin repeat key:=readkey; until (key=#8) or (key=#13) end else
key:=readkey;
setcolor(0);
outtextxy(300,420,sa[xy].naz+#178);
if (key=#8) and (qq<>0) then begin
qq:=qq-2;
ke:=sa[xy].naz;
sa[xy].naz:='';
for yy:=1 to qq do sa[xy].naz:=sa[xy].naz+ke[yy];
end
else if (key>=#32) and (key<=#125) then
sa[xy].naz:=sa[xy].naz+key else qq:=qq-1;
until (key=#13);
setcolor(11);
outtextxy(300,420,sa[xy].naz);
sa[xy].lev:=le;
sa[xy].lei:=i;
sa[xy].liv:=li;
sa[xy].pkt:=pkt;
sa[xy].pkt1:=pkt1;
{save}
assign(sava,'robbo.sav');
rewrite(sava);
write(sava,sa);
close(sava);
end;
bb1:=false;
end;
procedure wpis;{...................WPIS..............}
begin
tt:=0;
wy1:=pkt1;
wy1:=wy1*10000+pkt;
repeat
tt:=tt+1;
until (hi[tt].wy<wy1) or (tt=11);
if tt<=10 then begin
 SetTextStyle(2, 0, 7);
SetViewPort(270, 400, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 450, GetMaxX , GetMaxY , ClipOn);
clearviewport;
SetViewPort(0, 0, GetMaxX , GetMaxY , ClipOn);
qq:=11;
repeat
qq:=qq-1;
hi[qq].wy:=hi[qq-1].wy;
hi[qq].lev:=hi[qq-1].lev;
hi[qq].naz:=hi[qq-1].naz;
hi[qq].pt1:=hi[qq-1].pt1;
hi[qq].pt2:=hi[qq-1].pt2;
until qq=tt;
hi[tt].wy:=wy1;
hi[tt].lev:=le;
hi[tt].pt1:=pkt;
hi[tt].pt2:=pkt1;
qq:=0;
setcolor(14);
case tt of
1:ke:='1st';
2:ke:='2nd';
3:ke:='3rd';
4:ke:='4th';
5:ke:='5th';
6:ke:='6th';
7:ke:='7th';
8:ke:='8th';
9:ke:='9th';
10:ke:='10th';
end;
ke:=ke+' Place';
outtextxy(280,420,'Enter Your Name:');
outtextxy(280,400,ke);
hi[tt].naz:='';
repeat
qq:=qq+1;
setcolor(11);
outtextxy(280,440,hi[tt].naz+#178);
if qq=21 then begin repeat key:=readkey; until (key=#8) or (key=#13) end else
key:=readkey;
setcolor(0);
outtextxy(280,440,hi[tt].naz+#178);
if (key=#8) and (qq<>0) then begin
qq:=qq-2;
ke:=hi[tt].naz;
hi[tt].naz:='';
for xy:=1 to qq do hi[tt].naz:=hi[tt].naz+ke[xy];
end
else if (key>=#32) and (key<=#125) then
hi[tt].naz:=hi[tt].naz+key else qq:=qq-1;
until (key=#13);
setcolor(11);
outtextxy(280,440,hi[tt].naz);
key:=readkey;
end;
{save}
assign(his,'hiscores.dat');
rewrite(his);
write(his,hi);
close(his);
ClearViewPort;
end;
procedure load;{.................LOAD.GAME.............}
begin
setcolor(7);
OutTextxy(237,181,'Load game');
setcolor(8);
OutTextxy(238,180,'Load game');
  SetTextStyle(1, 0, 0);
setcolor(7);
OutTextxy(272,401,'Cancel');
setcolor(11);
line(255,245,255,389);
line(381,245,381,389);
for qq:=1 to 7 do line(255,221+24*qq,380,221+24*qq);
xy:=1;
repeat
for qq:=1 to 6 do begin
setcolor(7);
if xy=qq then setcolor(11);
SetTextStyle(2, 0, 7);
outtextxy(260,220+24*qq,sa[qq].naz);
end;
  SetTextStyle(1, 0, 0);
setcolor(8);
if xy=7 then setcolor(11);
OutTextxy(273,400,'Cancel');
key:=readkey;
case key of
#80:xy:=xy+1;
#72:xy:=xy-1;
end;
if xy=0 then xy:=7;
if xy=8 then xy:=1;
until (key=#13) and (sa[xy].lei<>0) or (xy=7) and (key=#13) ;
if (xy=7) then cleardevice else begin
i:=sa[xy].lei;
li:=sa[xy].liv;
le:=sa[xy].lev;
pkt:=sa[xy].pkt;
pkt1:=sa[xy].pkt1;
graa;
end;
end;
procedure plan;{.................PLANSZE..............}
begin
 q[2,1].ao:='111111111111111111111';
 q[3,1].ao:='1r   b    b 1t1t 81t1';
 q[4,1].ao:='1111b   1 b61     1 1';
 q[5,1].ao:='1t   1     b1 11111 1';
 q[6,1].ao:='1  b   b 1111 1t    1';
 q[7,1].ao:='1112111  3b   1 11111';
 q[8,1].ao:='17    14111 1 1 1   1';
 q[9,1].ao:='1  bbb1bb 1 1 1 1 1 1';
q[10,1].ao:='1tb t 1 k 1       1t1';
q[11,1].ao:='111111111111111111111';
q[1,1].sxx:=242;
q[2,1].sxx:=182;
q[3,1].sxx:=102;
q[1,1].so:=0;
q[2,1].so:=100;
q[3,1].so:=1;
q[4,1].so:=1;
q[5,1].so:=11;
q[6,1].so:=2;

 q[1,2].ao:='  1111111111111111';
 q[2,2].ao:='  1tbb  1t1  t1 o1';
 q[3,2].ao:='  1bbb  1b1  1  11';
 q[4,2].ao:='  1 b       b  1t1';
 q[5,2].ao:='  1z   1z1   b11 1';
 q[6,2].ao:='  1  1 ztz       1';
 q[7,2].ao:='  1    1z1  z   b1';
 q[8,2].ao:='  1 b          bz1';
 q[9,2].ao:='  1      z   111 1';
q[10,2].ao:='  1111z1    1 t1t1';
q[11,2].ao:='  1tb  1   zo  1 1';
q[12,2].ao:='  1oob 1t 1o  k1r1';
q[13,2].ao:='  1111111111111111';
q[1,2].sxx:=182;
q[2,2].sxx:=182;
q[3,2].sxx:=182;
q[1,2].so:=1;
q[2,2].so:=150;
q[3,2].so:=1;
q[4,2].so:=1;

 q[1,3].ao:='1111111111111111     ';
 q[2,3].ao:='1o 1t6 1  tDbtA1  q  ';
 q[3,3].ao:='1 t111b  b b   1     ';
 q[4,3].ao:='1     b   1t1111     ';
 q[5,3].ao:='1b bz1 1    1    1111';
 q[6,3].ao:='1 b1C1t111111    1 k1';
 q[7,3].ao:='1b 11111     11111 t1';
 q[8,3].ao:='1r 1    111111b tb b1';
 q[9,3].ao:='1111    1t  z  b b b1';
q[10,3].ao:='     1111 E    b bbb1';
q[11,3].ao:='     1  t1   1b21bF 1';
q[12,3].ao:='  p  1Bb b   1 t1b t1';
q[13,3].ao:='     1111111111111111';
q[1,3].sxx:=222;
q[2,3].sxx:=222;
q[3,3].sxx:=222;
q[1,3].so:=0;
q[2,3].so:=250;
q[3,3].so:=1;
q[4,3].so:=1;

 q[2,4].ao:='111111111111 11111111';
 q[3,4].ao:='1r1   1   G1 11  b  1';
 q[4,4].ao:='1 1 1 1 1111 1  b11J1';
 q[5,4].ao:='1   1   q1   1b   111';
 q[6,4].ao:='1111111211 111 bb bt1';
 q[7,4].ao:='1zztz zzt1 1 b b b  1';
 q[8,4].ao:='1kzz z  z1 1o b   111';
 q[9,4].ao:='1111111111111111111K1';
q[10,4].ao:='1o  b   b b   b b b 1';
q[11,4].ao:='1b   b b   b b   b b1';
q[12,4].ao:='111111111111111111111';
q[1,4].sxx:=302;
q[2,4].sxx:=302;
q[3,4].sxx:=302;
q[1,4].so:=0;
q[2,4].so:=500;
q[3,4].so:=2;
q[4,4].so:=0;
 q[1,5].ao:='1111111111    1111   ';
 q[2,5].ao:='1p b  1  111111  1111';
 q[3,5].ao:='1obDbt1 A1H  b      1';
 q[4,5].ao:='1 b   1 11111 t1 11I1';
 q[5,5].ao:='1111111 1t  111  1111';
 q[6,5].ao:='1 b  b b1     1  1   ';
 q[7,5].ao:='1  Cb   11 1  1  1111';
 q[8,5].ao:='1    b   1 1 1  b   1';
 q[9,5].ao:='11111111 1 1 1t1 11L1';
q[10,5].ao:='1  b bl1 1 1 111  111';
q[11,5].ao:='1  Bb  1 1 1      1p1';
q[12,5].ao:='16tb  t1   1  111   1';
q[13,5].ao:='111111111111111 11111';

 q[1,6].ao:='111111111111111111111';
 q[2,6].ao:='bbl            b    1';
 q[3,6].ao:='11 b 11  11b211 b 11b';
 q[4,6].ao:='1t1 18t1 1 1b1 1 3b 1';
 q[5,6].ao:='14tb1 b1b11t 11t 1bt1';
 q[6,6].ao:='1b1 1t 1 1 1 1 1 1 61';
 q[7,6].ao:='1 1  15bb11t 11 b 11b';
 q[8,6].ao:='1bt b     bb   b  b 1';
 q[9,6].ao:='1t1  b11b1bb11t1  bt1';
q[10,6].ao:='1 1k1    1t 1111 b  1';
q[11,6].ao:='1 111 1b 1rb b  b11t1';
q[12,6].ao:='1        9b b  b  171';
q[13,6].ao:='111111111111111111111';
q[1,6].sxx:=242;
q[2,6].sxx:=242;
q[3,6].sxx:=242;
q[1,6].so:=0;
q[2,6].so:=600;
q[3,6].so:=1;
q[4,6].so:=1;
 q[1,7].ao:='111111111111111111111';
 q[2,7].ao:='1ro1l1t1p1t1b1z1   11';
 q[3,7].ao:='11b1k5 4 3 2 z  b  11';
 q[4,7].ao:='11 1l1t1q1t1b1b  1 11';
 q[5,7].ao:='11 111111111111111b11';
 q[6,7].ao:='11 o1pp111    b b  11';
 q[7,7].ao:='111 1pp1K  b b b b  1';
 q[8,7].ao:='1oz 11z11111111   1z1';
 q[9,7].ao:='1 o11 zz1I    11111b1';
q[10,7].ao:='1b bzb  z1111 b     1';
q[11,7].ao:='1  b  1bb z11b111  11';
q[12,7].ao:='1b b o1  b z  18   G1';
q[13,7].ao:='111111111111111111111';
q[1,7].sxx:=322;
q[2,7].sxx:=322;
q[3,7].sxx:=322;
q[1,7].so:=0;
q[2,7].so:=650;
q[3,7].so:=2;
q[4,7].so:=0;
 q[1,8].ao:='111111111111111111111';
 q[2,8].ao:='1  b      b  bo 1   1';
 q[3,8].ao:='1  b  b 1  b b o1 b 1';
 q[4,8].ao:='1b1111111bb 11111 Bb1';
 q[5,8].ao:='1    1    1117 o1 b 1';
 q[6,8].ao:='1 11o1 111111o  11111';
 q[7,8].ao:='111111  L11 11b 11 11';
 q[8,8].ao:='1  b 1b1111b 1  1o 61';
 q[9,8].ao:='1  1 1 11Jb  1zb11b11';
q[10,8].ao:='1bb1 1  1111 1  1 bA1';
q[11,8].ao:='1  1 1 bb 1  1 z1   1';
q[12,8].ao:='1 91    oz1     1  H1';
q[13,8].ao:='111111111111111111111';
 q[1,9].ao:='111111111111111111111';
 q[2,9].ao:='1r1       1         1';
 q[3,9].ao:='1 1 11111 111111111 1';
 q[4,9].ao:='1   1     1         1';
 q[5,9].ao:='111 1111111 11111 111';
 q[6,9].ao:='1 1       1     1   1';
 q[7,9].ao:='1 1 11111 1 111 111 1';
 q[8,9].ao:='1 1     1     1 1   1';
 q[9,9].ao:='1 11111 11111 1 11111';
q[10,9].ao:='1 1   1 1 1   1     1';
q[11,9].ao:='1 1 1 1 1 1 1111111 1';
q[12,9].ao:='1   1     1       1k1';
q[13,9].ao:='111111111111111111111';
q[1,9].sxx:=17;
q[2,9].sxx:=17;
q[3,9].sxx:=17;
q[1,9].so:=0;
q[2,9].so:=650;
q[3,9].so:=1;
q[4,9].so:=1;

 q[1,10].ao:='11111111111111  11111';
 q[2,10].ao:='1 t t1t711t  1111qpl1';
 q[3,10].ao:='1  b 11 1 b  3tG1N p1';
 q[4,10].ao:='1bb1b  b b 1111111111';
 q[5,10].ao:='1zz b      2t   b 1I1';
 q[6,10].ao:='1 111111111111bb t1 1';
 q[7,10].ao:='1 1 qp z9    b   o1 1';
 q[8,10].ao:='1 1 1111111 b  b111 1';
 q[9,10].ao:='1 1 1 ooob11111 4   1';
q[10,10].ao:='1o1 1   b o t   1bb 1';
q[11,10].ao:='1 1L1t11111111111 tb1';
q[12,10].ao:='1r1 1k1tbbbzq8zt5  61';
q[13,10].ao:='111111111111111111111';
q[1,10].sxx:=322;
q[2,10].sxx:=322;
q[3,10].sxx:=322;
q[1,10].so:=0;
q[2,10].so:=800;
q[3,10].so:=2;
q[4,10].so:=0;
 q[1,11].ao:=' 1111111    111111111';
 q[2,11].ao:=' 1bb  t11   1   1  F1';
 q[3,11].ao:=' 1 B   C1   1t1H1M  1';
 q[4,11].ao:=' 1 b b  1 111 1111111';
 q[5,11].ao:=' 1b bbb11 1 4      J1';
 q[6,11].ao:=' 1    o1  1 111111111';
 q[7,11].ao:=' 1111111  1 1        ';
 q[8,11].ao:='          1 1 111111 ';
 q[9,11].ao:='      11111 1 1  b 1 ';
q[10,11].ao:='  111 1     1 1 Db 1 ';
q[11,11].ao:='  1K111A 1111 1   E1 ';
q[12,11].ao:='  1 t   11    111111 ';
q[13,11].ao:='  1111111            ';

{.....LOAD.....}
(*assign(plik,diff.fil+'.lev');
{$I-}
reset(plik);
{$I+}
if ioresult<>0 then
writeln(' Brak pliku levels.dat !',#7,'!',#7,'!',#7)
else begin
read(plik,q);
close(plik);
end;*)
{.....SAVE.....}
(*assign(plik,'robbo.lev');
{$I-}
reset(plik);
{$I+}
if ioresult<>0 then
rewrite(plik);
write(plik,q);
close(plik);*)
end;
procedure options;{......................OPTIONS.................}
begin
for t1:=0 to 5 do begin
op(300,true);
setcolor(7);
case t1 of
0: OutTextxy(200,231,'Uses file:');
1: OutTextxy(200,266,'Time [ ]');
2: OutTextxy(200,301,'Difficulty:');
3: OutTextxy(200,336,'Sound [ ]');
4: OutTextxy(200,371,'Back to menu');
end;
setcolor(8);
case t1 of
1: OutTextxy(201,230,'Uses file:');
2: OutTextxy(201,265,'Time [ ]');
3: OutTextxy(201,300,'Difficulty:');
4: OutTextxy(201,335,'Sound [ ]');
5: OutTextxy(201,370,'Back to menu');
end;
end;
t1:=-1;
repeat
repeat
setcolor(8);
if t1=-1 then setcolor(11);
OutTextxy(201,230,'Uses file:');
setcolor(7);
if t1=-1 then setcolor(11);
outtextxy(345,230,diff.fil+'.lev');
setcolor(8);
if t1=0 then setcolor(11);
  OutTextxy(201,265,'Time [ ]');
setcolor(7);
if t1=0 then setcolor(11);
if diff.tim then else setcolor(0);
  OutTextxy(299,264,'x');
setcolor(7);
if t1=1 then setcolor(11);
case diff.dif of
1:OutTextxy(361,300,'Easy');
2:OutTextxy(361,300,'Medium');
3:OutTextxy(361,300,'Hard');
end;
setcolor(8);
if t1=1 then setcolor(11);
case diff.dif of
1:OutTextxy(201,300,'Difficulty: ');
2:OutTextxy(201,300,'Difficulty: ');
3:OutTextxy(201,300,'Difficulty: ');
end;
setcolor(8);
if t1=2 then setcolor(11);
  OutTextxy(201,335,'Sound [ ]');
setcolor(7);
if t1=2 then setcolor(11);
if diff.so then else setcolor(0);
  OutTextxy(317,334,'x');
setcolor(8);
if t1=3 then setcolor(11);
  OutTextxy(201,370,'Back to menu');
t1:=t1+2;
repeat
op(200,true);
setcolor(0);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
tt:=tt+1;
if tt=20 then tt:=1;
setcolor(11);
line(180,215+35*t1,165,215+35*t1);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
until keypressed;
setcolor(0);
line(180,215+35*t1,160,215+35*t1);
line(180,215+35*t1,160,(205+35*t1)+tt);
line(180,215+35*t1,160,(225+35*t1)-tt);
line(165,215+35*t1,160,(205+35*t1)+tt);
line(165,215+35*t1,160,(225+35*t1)-tt);
t1:=t1-2;
key:=readkey;
case key of
#80:t1:=t1+1;
#72:t1:=t1-1;
end;
if diff.so then
if (key=#80) or (key=#72) then
sound(91);
delay(15);
nosound;
if t1=-2 then t1:=3;
if t1=4 then t1:=-1;
until key=#13;
if diff.so then
sound(391);
delay(5);
nosound;
if key=#13 then begin
qq:=0;
if t1=-1 then begin
setcolor(0);
ke:=diff.fil;
outtextxy(345,230,diff.fil+'.lev');
diff.fil:='';
repeat
qq:=qq+1;
setcolor(11);
outtextxy(345,230,diff.fil+'_');
if qq=9 then begin repeat key:=readkey; until (key=#8) or (key=#13) end else
key:=readkey;
setcolor(0);
outtextxy(345,230,diff.fil+'_');
if (key=#8) and (qq<>0) then begin
qq:=qq-2;
ke:=diff.fil;
diff.fil:='';
for xy:=1 to qq do diff.fil:=diff.fil+ke[xy];
end
else if (key>=#33) and (key<=#125) and (key<>'.') then begin
if (key<=#90) and (key>=#65) then for yx:=1 to 32 do key:=succ(key);
diff.fil:=diff.fil+key; end else qq:=qq-1;
until (key=#13);
setcolor(0);
outtextxy(345,230,diff.fil+'_');
if diff.fil='' then diff.fil:=ke;
setcolor(11);
outtextxy(345,230,diff.fil+'.lev');
end;
setcolor(0);
if t1=0 then if diff.tim then begin
diff.tim:=false;
  OutTextxy(299,264,'x');
end
else begin
diff.tim:=true;
end;
if t1=1 then begin
setcolor(0);
case diff.dif of
1:OutTextxy(361,300,'Easy');
2:OutTextxy(361,300,'Medium');
3:OutTextxy(361,300,'Hard');
end;
diff.dif:=diff.dif+1;
if diff.dif=4 then diff.dif:=1;
end;
if t1=2 then if diff.so  then begin
diff.so:=false;
OutTextxy(317,334,'x');
end
else begin
diff.so:=true;
end;
end;
until (key=#13) and (t1=3);
for t1:=0 to 5 do begin
op(300,true);
setcolor(0);
outtextxy(345,230,diff.fil+'.lev');
case diff.dif of
1:OutTextxy(361,300,'Easy');
2:OutTextxy(361,300,'Medium');
3:OutTextxy(361,300,'Hard');
end;
OutTextxy(299,264,'x');
OutTextxy(317,334,'x');
case t1 of
0: OutTextxy(200,231,'Uses file:');
1: OutTextxy(200,266,'Time [ ]');
2: OutTextxy(200,301,'Difficulty:');
3: OutTextxy(200,336,'Sound [ ]');
4: OutTextxy(200,371,'Back to menu');
end;
case t1 of
1: OutTextxy(201,230,'Uses file:');
2: OutTextxy(201,265,'Time [ ]');
3: OutTextxy(201,300,'Difficulty:');
4: OutTextxy(201,335,'Sound [ ]');
5: OutTextxy(201,370,'Back to menu');
end;
end;
t1:=4;
end;
begin{....................MENU...................}
clrscr;
diff.dif:=2;
diff.tim:=true;
diff.so:=true;
diff.fil:='robbo';
sa[1].naz:='EMPTY';
sa[2].naz:='EMPTY';
sa[3].naz:='EMPTY';
sa[4].naz:='EMPTY';
sa[5].naz:='EMPTY';
sa[6].naz:='EMPTY';
hi[1].wy:=10000;
hi[2].wy:=9000;
hi[3].wy:=8000;
hi[4].wy:=7000;
hi[5].wy:=6000;
hi[6].wy:=5000;
hi[7].wy:=4000;
hi[8].wy:=3000;
hi[9].wy:=2000;
hi[10].wy:=10000;
hi[1].pt2:=1;
hi[2].pt1:=9000;
hi[3].pt1:=8000;
hi[4].pt1:=7000;
hi[5].pt1:=6000;
hi[6].pt1:=5000;
hi[7].pt1:=4000;
hi[8].pt1:=3000;
hi[9].pt1:=2000;
hi[10].pt1:=1000;
hi[1].naz:='G.I.L.' ;
hi[2].naz:='Anzelmo';
hi[3].naz:='Cimek';
hi[4].naz:='Sebo';
hi[5].naz:='Super Agent G.I.L.';
hi[6].naz:='A.N.Z.';
hi[7].naz:='P.C.K.';
hi[8].naz:='Sebak';
hi[9].naz:='(c) G.I.L. STUDIO 1997';
hi[10].naz:='G.I.L.';
{.....LOAD.....}
assign(diff0,'config.cfg');
{$I-}
reset(diff0);
{$I+}
if ioresult<>0 then
writeln('Brak config.cfg',#7)
else begin
read(diff0,diff);
close(diff0);
end;

assign(his,'hiscores.dat');
{$I-}
reset(his);
{$I+}
if ioresult<>0 then
writeln('Brak hiscores.dat',#7)
else begin
read(his,hi);
close(his);
end;

assign(sava,'robbo.sav');
{$I-}
reset(sava);
{$I+}
if ioresult<>0 then
writeln('Brak robbo.sav',#7)
else begin
read(sava,sa);
close(sava);
end;
d:=detect;
InitGraph(d,m,'\TP\BGI');
intro;
t1:=1;
SetViewPort(0, 0, GetMaxX , GetMaxY , ClipOn);
ClearViewPort;
{cleardevice;}
repeat
setcolor(11);
  SetTextStyle(2, 0, 5);
outtextxy(420,70,'Program by');
rectangle(420,90,445,120);
line(445,100,430,100);
line(430,100,430,110);
line(430,110,435,110);
rectangle(445,90,470,120);
line(455,120,455,110);
line(455,100,460,100);
line(463,110,470,110);
line(470,120,463,110);
rectangle(470,90,495,120);
line(470,100,485,100);
line(480,110,495,110);
rectangle(495,90,520,120);
line(505,100,520,100);
line(505,110,520,110);
rectangle(520,90,545,120);
line(530,100,545,100);
line(520,110,535,110);
rectangle(545,90,555,120);
rectangle(555,90,580,120);
line(565,100,580,100);
line(565,110,580,110);
rectangle(580,90,590,120);
line(580,90,605,90);
line(580,120,605,120);
line(605,90,590,115);
line(605,120,596,105);

rectangle(420,120,430,160);
line(440,150,482,150);
line(430,160,595,160);
rectangle(440,120,450,150);
line(460,145,460,150);
line(480,150,465,120);
line(460,135,460,130);
line(460,135,462,135);
line(460,145,467,145);
line(463,135,460,130);
line(467,145,470,150);

line(485,160,505,135);
line(475,160,487,145);
line(487,145,479,145);
line(485,135,505,135);
line(485,135,497,120);
line(474,136,487,120);
line(529,120,510,145);
line(510,145,523,145);
line(518,135,532,160);
line(526,125,540,150);
line(540,150,550,150);
line(550,150,550,120);
line(560,160,560,120);
line(570,120,570,160);
line(595,120,570,150);
line(595,160,578,140);

SetFillStyle(1,2);
floodfill(421,91,11);
SetFillStyle(1,3);
floodfill(446,91,11);
SetFillStyle(1,4);
floodfill(471,91,11);
SetFillStyle(1,5);
floodfill(496,91,11);
SetFillStyle(1,6);
floodfill(521,91,11);
SetFillStyle(1,7);
floodfill(546,91,11);
SetFillStyle(1,8);
floodfill(551,91,11);
SetFillStyle(1,9);
floodfill(576,91,11);
SetFillStyle(1,10);
floodfill(586,91,11);
floodfill(591,91,11);
floodfill(591,119,11);

SetFillStyle(1,10);
floodfill(421,121,11);
SetFillStyle(1,11);
floodfill(431,121,11);
SetFillStyle(1,12);
floodfill(441,121,11);
SetFillStyle(1,13);
floodfill(451,121,11);
SetFillStyle(1,6);
floodfill(491,121,11);
SetFillStyle(1,14);
floodfill(511,121,11);
SetFillStyle(1,1);
floodfill(551,121,11);
SetFillStyle(1,2);
floodfill(561,121,11);
floodfill(591,121,11);
floodfill(591,159,11);

setcolor(11);
  SetTextStyle(1, 1, 0);
  OutTextxy(5,155,'The');
setcolor(9);
  SetTextStyle(2, 1, 4);
  OutTextxy(8,80,'new');
setcolor(14);
  SetTextStyle(7, 1, 0);
  OutTextxy(5,50,'world');
setcolor(11);
  SetTextStyle(4, 0, 0);
setcolor(12);
  OutTextxy(20,10,'of');
  SetTextStyle(10, 0, 6);
setcolor(9);
  Outtextxy(60,20,'Robbo');
  SetTextStyle(2, 0, 0);
setcolor(11);
  Outtextxy(60,130,'(c) Copyright G.I.L. Studio 1997');
  SetTextStyle(1, 0, 0);
for tt:=1 to 6 do begin
op(300,true);
setcolor(7);
case tt of
1:OutTextxy(241,231,'New game');
2:OutTextxy(237,266,'Load game');
3:OutTextxy(231,301,'High scores');
4:OutTextxy(263,336,'Options');
5:OutTextxy(288,371,'Quit');
end;
setcolor(8);
case tt of
2:OutTextxy(242,230,'New game');
3:OutTextxy(238,265,'Load game');
4:OutTextxy(232,300,'High scores');
5:OutTextxy(264,335,'Options');
6:OutTextxy(289,370,'Quit');
end;
end;
repeat
  SetTextStyle(1, 0, 0);
setcolor(8);
if t1=1 then setcolor(11);
  OutTextxy(242,230,'New game');
setcolor(8);
if t1=2 then setcolor(11);
  OutTextxy(238,265,'Load game');
setcolor(8);
if t1=3 then setcolor(11);
  OutTextxy(232,300,'High scores');
setcolor(8);
if t1=4 then setcolor(11);
  OutTextxy(264,335,'Options');
setcolor(8);
if t1=5 then setcolor(11);
  OutTextxy(289,370,'Quit');
repeat
op(200,true);
setcolor(0);
line(200,215+35*t1,180,(205+35*t1)+tt);
line(200,215+35*t1,180,(225+35*t1)-tt);
line(440,215+35*t1,460,(205+35*t1)+tt);
line(440,215+35*t1,460,(225+35*t1)-tt);

line(185,215+35*t1,180,(205+35*t1)+tt);
line(185,215+35*t1,180,(225+35*t1)-tt);
line(455,215+35*t1,460,(205+35*t1)+tt);
line(455,215+35*t1,460,(225+35*t1)-tt);

tt:=tt+1;
if tt=20 then tt:=1;
setcolor(11);
line(200,215+35*t1,185,215+35*t1);
line(200,215+35*t1,180,(205+35*t1)+tt);
line(185,215+35*t1,180,(205+35*t1)+tt);
line(185,215+35*t1,180,(225+35*t1)-tt);
line(200,215+35*t1,180,(225+35*t1)-tt);

line(440,215+35*t1,455,215+35*t1);
line(440,215+35*t1,460,(205+35*t1)+tt);
line(440,215+35*t1,460,(225+35*t1)-tt);
line(455,215+35*t1,460,(205+35*t1)+tt);
line(455,215+35*t1,460,(225+35*t1)-tt);
until keypressed;
setcolor(0);
line(200,215+35*t1,185,215+35*t1);
line(200,215+35*t1,180,(205+35*t1)+tt);
line(200,215+35*t1,180,(225+35*t1)-tt);
line(185,215+35*t1,180,(205+35*t1)+tt);
line(185,215+35*t1,180,(225+35*t1)-tt);

line(440,215+35*t1,455,215+35*t1);
line(440,215+35*t1,460,(205+35*t1)+tt);
line(440,215+35*t1,460,(225+35*t1)-tt);
line(455,215+35*t1,460,(205+35*t1)+tt);
line(455,215+35*t1,460,(225+35*t1)-tt);
key:=readkey;
case key of
#80:t1:=t1+1;
#72:t1:=t1-1;
end;
if diff.so then
if (key=#80) or (key=#72) then
sound(91);
delay(15);
nosound;
if t1=0 then t1:=5;
if t1=6 then t1:=1;
until key=#13;
if diff.so then
sound(391);
delay(5);
nosound;
{cleardevice;}
le:=1;
i:=1;
plan;
li:=q[6,1].so;
pkt:=0;
pkt1:=0;
  SetTextStyle(1, 0, 0);
yy:=1;
for tt:=1 to 6 do begin
op(300,true);
setcolor(0);
case tt of
1:OutTextxy(241,231,'New game');
2:OutTextxy(237,266,'Load game');
3:OutTextxy(231,301,'High scores');
4:OutTextxy(263,336,'Options');
5:OutTextxy(288,371,'Quit');
end;
setcolor(0);
case tt of
2:OutTextxy(242,230,'New game');
3:OutTextxy(238,265,'Load game');
4:OutTextxy(232,300,'High scores');
5:OutTextxy(264,335,'Options');
6:OutTextxy(289,370,'Quit');
end;
end;
case t1 of
1:graa;
2:load;
3:high;
4:options;
end;
until t1=5;
{.....SAVE.....}
assign(diff0,'config.cfg');
rewrite(diff0);
write(diff0,diff);
close(diff0);
closegraph;
clrscr;
writeln;
writeln('Thanks for playing The New World of Robbo.');
key:=readkey;
end.