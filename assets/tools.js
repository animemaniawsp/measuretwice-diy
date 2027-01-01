
"use strict";
/* MeasureTwice DIY calculators. Canonical units inside: feet, inches, sq ft, US gallons.
   Pure functions are exported for Node tests; DOM code only runs in a browser. */
function pos(v, name){ if(!(v>0) || !isFinite(v)) throw new Error(name+" must be a number greater than zero."); return v; }
function nonNeg(v, name){ if(!(v>=0) || !isFinite(v)) throw new Error(name+" cannot be negative."); return v; }

function paintCalc(o){
  pos(o.length,"Room length"); pos(o.width,"Room width"); pos(o.height,"Ceiling height");
  nonNeg(o.doors,"Doors"); nonNeg(o.windows,"Windows"); pos(o.coats,"Coats"); pos(o.coverage,"Coverage");
  var wall = 2*(o.length+o.width)*o.height - o.doors*21 - o.windows*15;
  if(wall<=0) throw new Error("Doors and windows cover the whole wall area — check your numbers.");
  var ceiling = o.includeCeiling ? o.length*o.width : 0;
  var area = wall + ceiling;
  var gallons = area*o.coats/o.coverage;
  var quarts = Math.ceil(gallons*4);
  var buy;
  if(quarts<=3) buy = quarts+(quarts===1?" quart":" quarts");
  else { var g=Math.floor(quarts/4), q=quarts%4; if(q===3){g+=1;q=0;}
    buy = g+(g===1?" gallon":" gallons")+(q? " + "+q+(q===1?" quart":" quarts"):""); }
  return {wallArea:wall, ceilingArea:ceiling, area:area, gallons:gallons, liters:gallons*3.78541, buy:buy};
}
function tileCalc(o){
  pos(o.area,"Area"); pos(o.tileLength,"Tile length"); pos(o.tileWidth,"Tile width");
  nonNeg(o.grout,"Grout joint"); nonNeg(o.waste,"Waste"); pos(o.perBox,"Tiles per box");
  var coverage = (o.tileLength+o.grout)*(o.tileWidth+o.grout)/144;
  var tiles = Math.ceil(o.area*(1+o.waste/100)/coverage);
  return {coveragePerTile:coverage, tiles:tiles, boxes:Math.ceil(tiles/o.perBox),
          areaWithWaste:o.area*(1+o.waste/100)};
}
function groutCalc(o){
  pos(o.area,"Area"); pos(o.tileLength,"Tile length"); pos(o.tileWidth,"Tile width");
  pos(o.jointWidth,"Joint width"); pos(o.tileThickness,"Tile thickness");
  nonNeg(o.waste,"Waste"); pos(o.bagSize,"Bag size");
  /* Joint volume per sq ft: 144*(L+W)/(L*W) is joint length (in) per sq ft;
     times joint width and tile thickness gives cubic inches. Cement grout
     at about 110 lb per cubic foot (1728 cu in) matches manufacturer
     coverage charts closely (e.g. 12x24 tile, 1/8 in joint: ~465 sq ft
     per 25 lb bag here vs 461 on Custom Building Products' chart). */
  var lbPerSqFt = 144*(o.tileLength+o.tileWidth)/(o.tileLength*o.tileWidth)
                * o.jointWidth * o.tileThickness / 1728 * 110;
  var lbExact = o.area * lbPerSqFt;
  var lbWithWaste = lbExact * (1 + o.waste/100);
  return {lbPerSqFt:lbPerSqFt, lbExact:lbExact, lbWithWaste:lbWithWaste,
          kgWithWaste:lbWithWaste*0.453592,
          coveragePerBag:o.bagSize/lbPerSqFt,
          bags:Math.ceil(lbWithWaste/o.bagSize)};
}
function mulchCalc(o){
  pos(o.length,"Bed length"); pos(o.width,"Bed width"); pos(o.depth,"Depth");
  nonNeg(o.extra,"Extra"); pos(o.bagSize,"Bag size");
  var cuFt = o.length*o.width*(o.depth/12)*(1+o.extra/100);
  return {area:o.length*o.width, cuFt:cuFt, cuYd:cuFt/27, bags:Math.ceil(cuFt/o.bagSize),
          liters:cuFt*28.3168};
}
function flooringCalc(o){
  pos(o.length,"Room length"); pos(o.width,"Room width"); pos(o.boxCoverage,"Coverage per box");
  nonNeg(o.waste,"Waste"); nonNeg(o.pricePerBox,"Price per box");
  var area=o.length*o.width, order=area*(1+o.waste/100), boxes=Math.ceil(order/o.boxCoverage);
  return {area:area, orderArea:order, boxes:boxes, purchased:boxes*o.boxCoverage,
          cost:boxes*o.pricePerBox, perimeter:2*(o.length+o.width)};
}
function concreteCalc(o){
  pos(o.length,"Slab length"); pos(o.width,"Slab width"); pos(o.thickness,"Thickness");
  nonNeg(o.extra,"Extra");
  var cuFt=o.length*o.width*(o.thickness/12)*(1+o.extra/100);
  return {cuFt:cuFt, cuYd:cuFt/27, cuM:cuFt*0.0283168,
          bags80:Math.ceil(cuFt/0.60), bags60:Math.ceil(cuFt/0.45),
          bags50:Math.ceil(cuFt/0.375), bags40:Math.ceil(cuFt/0.30)};
}
function wallpaperCalc(o){
  pos(o.length,"Room length"); pos(o.width,"Room width"); pos(o.height,"Wall height");
  nonNeg(o.openings,"Openings width"); pos(o.rollWidth,"Roll width"); pos(o.rollLength,"Roll length");
  nonNeg(o.repeat,"Pattern repeat");
  var stripIn = o.height*12+4;
  if(o.repeat>0 && o.match!=="random"){
    stripIn = Math.ceil(stripIn/o.repeat)*o.repeat;
    if(o.match==="drop") stripIn += o.repeat/2;
  }
  var perRoll = Math.floor(o.rollLength*12/stripIn);
  if(perRoll<1) throw new Error("One strip is longer than the whole roll — check the wall height, roll length and pattern repeat.");
  var strips = 2*Math.ceil(o.length*12/o.rollWidth) + 2*Math.ceil(o.width*12/o.rollWidth)
             - Math.floor(o.openings*12/o.rollWidth);
  if(strips<1) throw new Error("Openings cover the whole room — check your numbers.");
  return {stripLengthIn:stripIn, stripsPerRoll:perRoll, strips:strips,
          rolls:Math.ceil(strips/perRoll)};
}
function gravelCalc(o){
  pos(o.length,"Length"); pos(o.width,"Width"); pos(o.depth,"Depth");
  nonNeg(o.extra,"Extra"); pos(o.density,"Density"); pos(o.bagSize,"Bag size");
  var cuFt=o.length*o.width*(o.depth/12)*(1+o.extra/100), cuYd=cuFt/27;
  return {area:o.length*o.width, cuFt:cuFt, cuYd:cuYd, cuM:cuFt*0.0283168,
          tons:cuYd*o.density, tonnes:cuYd*o.density*0.907185,
          bags:Math.ceil(cuFt/o.bagSize)};
}
function drywallCalc(o){
  pos(o.length,"Room length"); pos(o.width,"Room width"); pos(o.height,"Ceiling height");
  nonNeg(o.openings,"Openings area"); nonNeg(o.waste,"Waste");
  var sheetArea=Number(o.sheetSize); pos(sheetArea,"Sheet size");
  var wall=2*(o.length+o.width)*o.height-o.openings;
  if(wall<=0) throw new Error("Openings cover the whole wall area — check your numbers.");
  var ceiling=o.includeCeiling? o.length*o.width:0, area=wall+ceiling;
  var areaWithWaste=area*(1+o.waste/100);
  return {wallArea:wall, ceilingArea:ceiling, area:area, areaWithWaste:areaWithWaste,
          sheetArea:sheetArea, sheets:Math.ceil(areaWithWaste/sheetArea)};
}
function deckCalc(o){
  pos(o.length,"Deck length"); pos(o.width,"Deck width"); pos(o.boardWidth,"Board width");
  nonNeg(o.gap,"Gap"); pos(o.boardLength,"Board length"); nonNeg(o.waste,"Waste");
  pos(o.joistSpacing,"Joist spacing");
  var rows=Math.ceil((o.width*12+o.gap)/(o.boardWidth+o.gap));
  var linearFt=rows*o.length, linearWithWaste=linearFt*(1+o.waste/100);
  var joists=Math.ceil(o.length*12/o.joistSpacing)+1;
  return {area:o.length*o.width, rows:rows, linearFt:linearFt,
          linearWithWaste:linearWithWaste, boards:Math.ceil(linearWithWaste/o.boardLength),
          joists:joists, screws:rows*joists*2};
}
function fenceCalc(o){
  pos(o.runLength,"Fence length"); nonNeg(o.gateWidth,"Gate width");
  pos(o.panelWidth,"Panel width"); pos(o.postSpacing,"Post spacing");
  pos(o.picketWidth,"Picket width"); nonNeg(o.picketGap,"Picket gap"); nonNeg(o.waste,"Waste");
  var net=o.runLength-o.gateWidth;
  if(net<=0) throw new Error("The gate is as wide as the whole fence — check your numbers.");
  return {netLength:net, sections:Math.ceil(net/o.panelWidth),
          posts:Math.ceil(net/o.postSpacing)+1,
          pickets:Math.ceil(net*12/(o.picketWidth+o.picketGap)*(1+o.waste/100))};
}
function sodCalc(o){
  pos(o.length,"Lawn length"); pos(o.width,"Lawn width"); nonNeg(o.waste,"Waste");
  pos(o.rollCoverage,"Coverage per roll"); pos(o.palletCoverage,"Coverage per pallet");
  var area=o.length*o.width, orderArea=area*(1+o.waste/100);
  var fullPallets=Math.floor(orderArea/o.palletCoverage);
  var remainder=orderArea-fullPallets*o.palletCoverage;
  return {area:area, orderArea:orderArea, rolls:Math.ceil(orderArea/o.rollCoverage),
          palletsExact:orderArea/o.palletCoverage, palletsOnly:Math.ceil(orderArea/o.palletCoverage),
          fullPallets:fullPallets, remainderRolls:Math.ceil(remainder/o.rollCoverage)};
}
function topsoilCalc(o){
  pos(o.length,"Bed length"); pos(o.width,"Bed width"); pos(o.depth,"Soil depth");
  pos(o.beds,"Number of beds"); nonNeg(o.extra,"Extra"); pos(o.bagSize,"Bag size");
  var perBed=o.length*o.width*(o.depth/12);
  var cuFt=perBed*o.beds*(1+o.extra/100);
  return {area:o.length*o.width*o.beds, perBedCuFt:perBed, cuFt:cuFt, cuYd:cuFt/27,
          bags:Math.ceil(cuFt/o.bagSize), liters:cuFt*28.3168, cuM:cuFt*0.0283168};
}
function paverCalc(o){
  pos(o.length,"Patio length"); pos(o.width,"Patio width");
  pos(o.paverLength,"Paver length"); pos(o.paverWidth,"Paver width");
  nonNeg(o.joint,"Joint width"); nonNeg(o.waste,"Waste");
  pos(o.baseDepth,"Base depth"); pos(o.sandDepth,"Sand depth");
  pos(o.density,"Density"); pos(o.sandBagSize,"Sand bag size");
  var area=o.length*o.width;
  var coverage=(o.paverLength+o.joint)*(o.paverWidth+o.joint)/144;
  var baseArea=(o.length+1)*(o.width+1);
  var baseCuFt=baseArea*(o.baseDepth/12), sandCuFt=area*(o.sandDepth/12);
  return {area:area, coveragePerPaver:coverage,
          pavers:Math.ceil(area*(1+o.waste/100)/coverage),
          baseArea:baseArea, baseCuFt:baseCuFt, baseCuYd:baseCuFt/27,
          baseTons:baseCuFt/27*o.density,
          sandCuFt:sandCuFt, sandCuYd:sandCuFt/27,
          sandBags:Math.ceil(sandCuFt/o.sandBagSize)};
}
function stairCalc(o){
  pos(o.totalRise,"Total rise"); pos(o.targetRiser,"Target riser height");
  pos(o.treadDepth,"Tread depth");
  var risers=Math.max(1,Math.round(o.totalRise/o.targetRiser));
  var treads=Math.max(0,risers-1);
  var actualRiser=o.totalRise/risers;
  var totalRun=treads*o.treadDepth;
  var stringerIn=Math.sqrt(o.totalRise*o.totalRise+totalRun*totalRun);
  return {risers:risers, treads:treads, actualRiser:actualRiser,
          totalRun:totalRun, angle:Math.atan(actualRiser/o.treadDepth)*180/Math.PI,
          stringerIn:stringerIn, stringerFt:stringerIn/12,
          stockFt:Math.max(8,Math.ceil(stringerIn/12/2)*2)};
}
function boardFootCalc(o){
  pos(o.thickness,"Thickness"); pos(o.width,"Width"); pos(o.length,"Length");
  pos(o.quantity,"Number of boards"); nonNeg(o.pricePerBoardFoot,"Price per board foot");
  var perBoard=o.thickness*o.width*o.length/12;
  var total=perBoard*o.quantity;
  return {perBoard:perBoard, total:total, linearFt:o.length*o.quantity,
          cuFt:total/12, cuM:total*0.00235974, cost:total*o.pricePerBoardFoot,
          costPerBoard:perBoard*o.pricePerBoardFoot};
}
function paintCostCalc(o){
  pos(o.area,"Area to paint"); pos(o.coats,"Coats"); pos(o.coverage,"Coverage");
  nonNeg(o.pricePerGallon,"Price per gallon"); nonNeg(o.primerCoats,"Primer coats");
  pos(o.primerCoverage,"Primer coverage"); nonNeg(o.primerPrice,"Primer price per gallon");
  nonNeg(o.supplies,"Supplies cost"); nonNeg(o.taxPercent,"Tax");
  var paintGallons=o.area*o.coats/o.coverage;
  var paintBuy=Math.ceil(paintGallons);
  var primerGallons=o.primerCoats>0 ? o.area*o.primerCoats/o.primerCoverage : 0;
  var primerBuy=Math.ceil(primerGallons);
  var paintCost=paintBuy*o.pricePerGallon;
  var primerCost=primerBuy*o.primerPrice;
  var subtotal=paintCost+primerCost+o.supplies;
  var total=subtotal*(1+o.taxPercent/100);
  return {paintGallons:paintGallons, paintBuy:paintBuy, paintCost:paintCost,
          primerGallons:primerGallons, primerBuy:primerBuy, primerCost:primerCost,
          subtotal:subtotal, total:total, costPerSqFt:total/o.area};
}
var CALC={paintCalc:paintCalc,paintCostCalc:paintCostCalc,tileCalc:tileCalc,groutCalc:groutCalc,mulchCalc:mulchCalc,
          flooringCalc:flooringCalc,concreteCalc:concreteCalc,wallpaperCalc:wallpaperCalc,
          gravelCalc:gravelCalc,drywallCalc:drywallCalc,deckCalc:deckCalc,fenceCalc:fenceCalc,
          sodCalc:sodCalc,topsoilCalc:topsoilCalc,paverCalc:paverCalc,stairCalc:stairCalc,
          boardFootCalc:boardFootCalc};
if(typeof module!=="undefined" && module.exports){ module.exports=CALC; }

if(typeof document!=="undefined"){
  var FACTOR={ft:0.3048,in:2.54,sqft:0.092903,coverage:0.024543};
  function fmt(n,d){ return Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}); }
  function readForm(form){
    var units=form.querySelector("[name=units]").value, vals={units:units};
    form.querySelectorAll("input,select").forEach(function(el){
      if(el.name==="units") return;
      if(el.type==="checkbox"){ vals[el.name]=el.checked; return; }
      if(el.tagName==="SELECT"){ vals[el.name]=el.value; return; }
      var v=parseFloat(el.value);
      if(el.dataset.kind && units==="metric") v=v/FACTOR[el.dataset.kind];
      vals[el.name]=v;
    });
    return vals;
  }
  function render(form, headline, rows, note){
    var box=form.parentElement.querySelector(".result");
    var h='<div class="headline">'+headline+"</div>";
    if(rows.length){ h+="<table><tbody>"+rows.map(function(r){
      return "<tr><th scope='row'>"+r[0]+"</th><td>"+r[1]+"</td></tr>";}).join("")+"</tbody></table>"; }
    if(note) h+='<p class="note">'+note+"</p>";
    box.innerHTML=h; box.hidden=false;
    var err=form.parentElement.querySelector(".error"); if(err) err.hidden=true;
  }
  function fail(form,msg){
    var err=form.parentElement.querySelector(".error");
    err.textContent=msg; err.hidden=false;
    form.parentElement.querySelector(".result").hidden=true;
  }
  var HANDLERS={
    paint:function(v){ var r=paintCalc(v), m=v.units==="metric";
      render(this, m? "Buy about "+fmt(r.liters,1)+" litres" : "Buy "+r.buy,
        [["Wall area to paint", m? fmt(r.wallArea*0.092903,1)+" m²" : fmt(r.wallArea,0)+" sq ft"],
         ["Ceiling", v.includeCeiling? (m? fmt(r.ceilingArea*0.092903,1)+" m²" : fmt(r.ceilingArea,0)+" sq ft") : "Not included"],
         ["Paint needed, "+v.coats+" coat(s)", fmt(r.gallons,2)+" US gallons ("+fmt(r.liters,1)+" L)"]],
        "Assumes 21 sq ft per door and 15 sq ft per window. Coverage comes from the can — check yours before buying."); },
    tile:function(v){ if(v.units==="metric"){ /* area/box already canonical; tile dims converted via kind=in */ }
      var r=tileCalc(v), m=v.units==="metric";
      render(this, "Buy "+r.tiles+" tiles ("+r.boxes+" boxes)",
        [["Area including "+fmt(v.waste,0)+"% waste", m? fmt(r.areaWithWaste*0.092903,1)+" m²" : fmt(r.areaWithWaste,1)+" sq ft"],
         ["Coverage per tile incl. grout joint", fmt(r.coveragePerTile,3)+" sq ft"],
         ["Boxes at "+fmt(v.perBox,0)+" tiles per box", r.boxes]],
        "Keep one unopened box if the store allows returns — dye lots vary and future repairs need a match."); },
    grout:function(v){ var r=groutCalc(v), m=v.units==="metric";
      render(this, "Buy "+r.bags+(r.bags===1?" bag":" bags")+" of grout ("+fmt(v.bagSize,0)+" lb each)",
        [["Grout needed incl. "+fmt(v.waste,0)+"% extra", fmt(r.lbWithWaste,1)+" lb ("+fmt(r.kgWithWaste,1)+" kg)"],
         ["Grout per square foot at this tile and joint", fmt(r.lbPerSqFt,3)+" lb"],
         ["Coverage of one "+fmt(v.bagSize,0)+" lb bag", m? fmt(r.coveragePerBag*0.092903,1)+" m²" : fmt(r.coveragePerBag,0)+" sq ft"]],
        "Estimate from joint volume at about 110 lb per cubic foot of cement grout — check the coverage chart on your bag, and buy every bag from the same lot so the colour matches."); },
    mulch:function(v){ var r=mulchCalc(v), m=v.units==="metric";
      render(this, m? "You need about "+fmt(r.liters,0)+" litres of mulch"
                    : "You need "+fmt(r.cuYd,2)+" cubic yards, or "+r.bags+" bags",
        [["Bed area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Volume", fmt(r.cuFt,1)+" cu ft ("+fmt(r.cuYd,2)+" cu yd / "+fmt(r.liters,0)+" L)"],
         ["Bags of "+fmt(v.bagSize,1)+" cu ft", r.bags]],
        "One cubic yard covers 108 sq ft at 3 inches deep. Bagged mulch is sold by volume, not weight."); },
    flooring:function(v){ var r=flooringCalc(v), m=v.units==="metric";
      var rows=[["Floor area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
        ["Order area incl. "+fmt(v.waste,0)+"% waste", m? fmt(r.orderArea*0.092903,1)+" m²" : fmt(r.orderArea,1)+" sq ft"],
        ["Flooring purchased", m? fmt(r.purchased*0.092903,1)+" m²" : fmt(r.purchased,1)+" sq ft"],
        ["Room perimeter (for trim)", m? fmt(r.perimeter*0.3048,1)+" m" : fmt(r.perimeter,0)+" ft"]];
      if(v.pricePerBox>0) rows.push(["Estimated material cost","$"+fmt(r.cost,2)]);
      render(this,"Buy "+r.boxes+" boxes",rows,
        "Buy all boxes from the same production lot, and keep one spare box for future repairs."); },
    concrete:function(v){ var r=concreteCalc(v);
      render(this,"You need "+fmt(r.cuYd,2)+" cubic yards of concrete",
        [["Volume",fmt(r.cuFt,1)+" cu ft ("+fmt(r.cuM,2)+" m³)"],
         ["80 lb bags (0.60 cu ft each)",r.bags80],
         ["60 lb bags (0.45 cu ft each)",r.bags60],
         ["50 lb bags (0.375 cu ft each)",r.bags50],
         ["40 lb bags (0.30 cu ft each)",r.bags40],
         ["Weight of the 80 lb option",fmt(r.bags80*80,0)+" lb"]],
        "Past about 1 cubic yard (45 × 80 lb bags), price a ready-mix truck — it is usually cheaper and far less lifting."); },
    wallpaper:function(v){ var r=wallpaperCalc(v), m=v.units==="metric";
      render(this,"Buy "+r.rolls+" rolls",
        [["Strips (drops) needed",r.strips],
         ["Length of each strip incl. trim & repeat", m? fmt(r.stripLengthIn*2.54,0)+" cm" : fmt(r.stripLengthIn,1)+" in"],
         ["Full strips per roll",r.stripsPerRoll]],
        "Order one spare roll from the same batch/lot number. US wallpaper is often priced per single roll but sold in double rolls — check what you are actually buying."); },
    gravel:function(v){ var r=gravelCalc(v), m=v.units==="metric";
      render(this, m? "You need about "+fmt(r.cuM,2)+" m³ ("+fmt(r.tonnes,2)+" tonnes)"
                    : "You need "+fmt(r.cuYd,2)+" cubic yards ("+fmt(r.tons,2)+" tons)",
        [["Area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Volume", fmt(r.cuFt,1)+" cu ft ("+fmt(r.cuYd,2)+" cu yd / "+fmt(r.cuM,2)+" m³)"],
         ["Weight at "+fmt(v.density,2)+" tons per cu yd", fmt(r.tons,2)+" US tons ("+fmt(r.tonnes,2)+" tonnes)"],
         ["Bags of "+fmt(v.bagSize,2)+" cu ft", r.bags]],
        "Density varies by stone type and moisture — confirm the tons-per-yard figure with your supplier before ordering by weight."); },
    drywall:function(v){ var r=drywallCalc(v), m=v.units==="metric";
      render(this,"Buy "+r.sheets+" sheets",
        [["Wall area after openings", m? fmt(r.wallArea*0.092903,1)+" m²" : fmt(r.wallArea,0)+" sq ft"],
         ["Ceiling", v.includeCeiling? (m? fmt(r.ceilingArea*0.092903,1)+" m²" : fmt(r.ceilingArea,0)+" sq ft") : "Not included"],
         ["Area incl. "+fmt(v.waste,0)+"% waste", m? fmt(r.areaWithWaste*0.092903,1)+" m²" : fmt(r.areaWithWaste,1)+" sq ft"],
         ["Coverage per sheet", fmt(r.sheetArea,0)+" sq ft"]],
        "Sheet sizes are the nominal imperial sizes sold in North America. Longer sheets mean fewer joints to tape, but they are heavier and harder to carry."); },
    deck:function(v){ var r=deckCalc(v), m=v.units==="metric";
      render(this,"Buy "+r.boards+" boards",
        [["Deck area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Rows of boards across the width", r.rows],
         ["Board length incl. "+fmt(v.waste,0)+"% waste", m? fmt(r.linearWithWaste*0.3048,1)+" m" : fmt(r.linearWithWaste,1)+" linear ft"],
         ["Screws (estimate, 2 per board per joist)", fmt(r.screws,0)]],
        "Screw count is an estimate: it assumes two screws where each row crosses each joist, before spares. Buy a box size that covers it with some left over."); },
    fence:function(v){ var r=fenceCalc(v), m=v.units==="metric";
      render(this,"Buy "+r.posts+" posts and "+r.sections+" panels — or "+r.pickets+" pickets",
        [["Fence length after gate", m? fmt(r.netLength*0.3048,1)+" m" : fmt(r.netLength,1)+" ft"],
         ["Posts at "+fmt(v.postSpacing,1)+" ft spacing (incl. both ends)", r.posts],
         ["Panels/sections of "+fmt(v.panelWidth,1)+" ft", r.sections],
         ["Pickets incl. "+fmt(v.waste,0)+"% waste (picket fence instead of panels)", r.pickets]],
        "Panels and pickets are alternatives — buy one system, not both. Corner, end and gate posts may need to be heavier; rails, brackets and post concrete are separate items."); },
    sod:function(v){ var r=sodCalc(v), m=v.units==="metric";
      var mix = r.remainderRolls===0 ? r.fullPallets+" full pallets, nothing extra"
        : r.fullPallets+" full pallets + "+r.remainderRolls+" loose rolls";
      render(this,"Order "+r.rolls+" rolls — or "+r.palletsOnly+" pallets",
        [["Lawn area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Order area incl. "+fmt(v.waste,0)+"% extra", m? fmt(r.orderArea*0.092903,1)+" m²" : fmt(r.orderArea,0)+" sq ft"],
         ["Rolls at "+fmt(v.rollCoverage,1)+" sq ft each", r.rolls],
         ["Pallets at "+fmt(v.palletCoverage,0)+" sq ft each", fmt(r.palletsExact,2)+" (round up to "+r.palletsOnly+")"],
         ["If your supplier sells both", mix]],
        "Roll and pallet coverage vary by farm — confirm both figures with your supplier and change them above if theirs differ. Sod is perishable: have the ground prepared and lay it the day it arrives."); },
    topsoil:function(v){ var r=topsoilCalc(v), m=v.units==="metric";
      render(this, m? "You need about "+fmt(r.cuM,2)+" m³ of topsoil ("+fmt(r.liters,0)+" litres)"
                    : "You need "+fmt(r.cuYd,2)+" cubic yards of topsoil, or "+r.bags+" bags",
        [["Total bed area ("+fmt(v.beds,0)+" bed(s))", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Volume per bed before extra", fmt(r.perBedCuFt,1)+" cu ft"],
         ["Total volume incl. "+fmt(v.extra,0)+"% extra", fmt(r.cuFt,1)+" cu ft ("+fmt(r.cuYd,2)+" cu yd / "+fmt(r.cuM,2)+" m³)"],
         ["Bags of "+fmt(v.bagSize,2)+" cu ft", r.bags]],
        "Measure the inside of the bed frame, not the outside. One cubic yard covers 54 sq ft at 6 inches deep or 27 sq ft at 12 inches."); },
    paver:function(v){ var r=paverCalc(v), m=v.units==="metric";
      render(this,"Buy "+r.pavers+" pavers",
        [["Patio area", m? fmt(r.area*0.092903,1)+" m²" : fmt(r.area,0)+" sq ft"],
         ["Coverage per paver incl. joint", fmt(r.coveragePerPaver,3)+" sq ft"],
         ["Crushed-stone base ("+fmt(v.baseDepth,1)+" in, extends 6 in past each edge)",
          fmt(r.baseCuYd,2)+" cu yd (about "+fmt(r.baseTons,2)+" US tons)"],
         ["Bedding sand ("+fmt(v.sandDepth,1)+" in)",
          fmt(r.sandCuFt,1)+" cu ft ("+fmt(r.sandCuYd,2)+" cu yd), or "+r.sandBags+" bags of "+fmt(v.sandBagSize,2)+" cu ft"]],
        "Base volume is the compacted layer in place — loose stone compacts down, so round the order up to your supplier's next half yard or half ton. Edge restraint, joint sand and geotextile are separate items."); },
    stair:function(v){ var r=stairCalc(v), m=v.units==="metric";
      var warn=[];
      if(r.actualRiser>7.75) warn.push("Warning: each riser is over 7¾ in, the 2021 IRC maximum for most house stairs — lower the target riser height so the flight gains a step.");
      if(v.treadDepth<10) warn.push("Warning: tread depth is under 10 in, the 2021 IRC minimum for most house stairs.");
      warn.push("Stringer length is the straight-line diagonal, before end cuts — if it lands close to a stock length, buy the next length up. Check local code for headroom, width, handrails and guards; this calculator sizes the flight only.");
      render(this, r.risers+" risers and "+r.treads+" treads",
        [["Actual riser height (all equal)", m? fmt(r.actualRiser*2.54,1)+" cm" : fmt(r.actualRiser,2)+" in"],
         ["Tread depth (run per step)", m? fmt(v.treadDepth*2.54,1)+" cm" : fmt(v.treadDepth,2)+" in"],
         ["Total run (floor space the flight needs)", m? fmt(r.totalRun*2.54/100,2)+" m" : fmt(r.totalRun,1)+" in ("+fmt(r.totalRun/12,2)+" ft)"],
         ["Stair angle", fmt(r.angle,1)+"°"],
         ["Stringer board, approx. diagonal", m? fmt(r.stringerIn*2.54/100,2)+" m" : fmt(r.stringerFt,2)+" ft — buy "+r.stockFt+" ft stock"]],
        warn.join(" ")); },
    paintcost:function(v){ var r=paintCostCalc(v), m=v.units==="metric";
      var rows=[["Paint needed, "+v.coats+" coat(s)", fmt(r.paintGallons,2)+" US gallons — buy "+r.paintBuy],
        ["Finish paint at $"+fmt(v.pricePerGallon,2)+" per gallon","$"+fmt(r.paintCost,2)]];
      if(v.primerCoats>0){
        rows.push(["Primer needed, "+v.primerCoats+" coat(s)", fmt(r.primerGallons,2)+" US gallons — buy "+r.primerBuy]);
        rows.push(["Primer at $"+fmt(v.primerPrice,2)+" per gallon","$"+fmt(r.primerCost,2)]);
      } else rows.push(["Primer","Not included"]);
      rows.push(["Supplies (rollers, tape, trays, drop cloths)","$"+fmt(v.supplies,2)]);
      if(v.taxPercent>0) rows.push(["Subtotal before "+fmt(v.taxPercent,1)+"% tax","$"+fmt(r.subtotal,2)]);
      rows.push(["Cost per square foot of wall", m? "$"+fmt(r.costPerSqFt/0.092903,2)+" per m²" : "$"+fmt(r.costPerSqFt,2)+" per sq ft"]);
      render(this,"Estimated total: $"+fmt(r.total,2),rows,
        "Cans are rounded up to whole gallons at the prices you entered — prices vary by brand and finish, so use your store's shelf price. Labour, patching compound and trim paint are not included."); },
    boardfoot:function(v){ var r=boardFootCalc(v), m=v.units==="metric";
      var rows=[["Board feet per board", fmt(r.perBoard,2)+" bf"],
        ["Total board feet ("+fmt(v.quantity,0)+" board(s))", fmt(r.total,2)+" bf"],
        ["Total length", m? fmt(r.linearFt*0.3048,1)+" m" : fmt(r.linearFt,1)+" linear ft"],
        ["Volume", fmt(r.cuFt,2)+" cu ft ("+fmt(r.cuM,3)+" m³)"]];
      if(v.pricePerBoardFoot>0){
        rows.push(["Cost per board at $"+fmt(v.pricePerBoardFoot,2)+"/bf","$"+fmt(r.costPerBoard,2)]);
        rows.push(["Estimated total cost","$"+fmt(r.cost,2)]);
      }
      render(this, fmt(r.total,2)+" board feet total", rows,
        "Enter the size you are billed for: nominal thickness and width for dimension lumber (a 2×6 counts as 2 by 6, not its dressed 1.5 by 5.5), rough thickness in quarters for hardwood. Confirm how your yard tallies before ordering."); }
  };
  document.querySelectorAll("form[data-tool]").forEach(function(form){
    var unitsSel=form.querySelector("[name=units]");
    var prevUnits=unitsSel.value;
    unitsSel.addEventListener("change",function(){
      var toMetric=unitsSel.value==="metric";
      form.querySelectorAll("input[data-kind]").forEach(function(el){
        var v=parseFloat(el.value); if(!isFinite(v)) return;
        var f=FACTOR[el.dataset.kind];
        el.value=Math.round((toMetric? v*f : v/f)*100)/100;
      });
      form.querySelectorAll(".unit-label").forEach(function(s){
        s.textContent=toMetric? s.dataset.met : s.dataset.imp;
      });
      prevUnits=unitsSel.value; run();
    });
    function run(){
      try{ HANDLERS[form.dataset.tool].call(form, readForm(form)); }
      catch(e){ fail(form,e.message); }
    }
    form.addEventListener("submit",function(e){ e.preventDefault(); run(); });
    form.addEventListener("input",run);
    run();
  });

}
