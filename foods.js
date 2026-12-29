// Our own rough estimates, only for dishes missing from USDA FoodData Central. Shown in the app as "our estimate".
// name | serving | kcal | protein g | carbs g | fat g
const FOODS=`Roti canai|1 piece|300|7|46|10
Fish and chips|1 serving|840|35|85|40
Tempeh|100 g|192|20|8|11
Doner kebab wrap|1 wrap|700|38|62|34
Shawarma, chicken|1 wrap|530|35|48|22
Chicken tikka masala|1 bowl, 250 g|380|30|15|22
Butter chicken|1 bowl, 250 g|440|30|14|30
Nasi lemak|1 plate with egg|640|18|75|30
Nasi goreng with egg|1 plate|600|20|78|23
Chicken rice, Hainanese|1 plate|600|27|75|21
Char kway teow|1 plate|740|23|76|38
Laksa|1 bowl|590|25|58|29
Satay, chicken|5 sticks with sauce|330|26|14|19
Dim sum, siu mai|4 pieces|230|13|14|13
Teh tarik|1 glass|160|4|27|4`.split('\n').map((l,i)=>{const[n,por,k,p,c,f]=l.split('|');return{n,por,kcal:+k,p:+p,c:+c,f:+f,src:'list'}});
