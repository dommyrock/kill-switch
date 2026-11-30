# Generates data/shared/countries.json. development = IMF WEO grouping (Apr 2025);
# income = World Bank FY2026 classification (July 2025). Centroids are approximate (for map placement).
import json
ADV = set("GU AD AU AT BE CA HR CY CZ DK EE FI FR DE GR HK IS IE IL IT JP KR LV LT LU MO MT NL NZ NO PT PR SM SG SK SI ES SE CH TW GB US".split())
# iso: name, subregion, region, income, lat, lon
R = """US|United States|Northern America|Americas|high|39.8|-98.6
CA|Canada|Northern America|Americas|high|56.1|-106.3
MX|Mexico|Central America|Americas|upper-middle|23.6|-102.5
BR|Brazil|South America|Americas|upper-middle|-14.2|-51.9
AR|Argentina|South America|Americas|upper-middle|-38.4|-63.6
CL|Chile|South America|Americas|high|-35.7|-71.5
CO|Colombia|South America|Americas|upper-middle|4.6|-74.3
PE|Peru|South America|Americas|upper-middle|-9.2|-75.0
EC|Ecuador|South America|Americas|upper-middle|-1.8|-78.2
VE|Venezuela|South America|Americas|unclassified|6.4|-66.6
CR|Costa Rica|Central America|Americas|high|9.7|-83.8
PA|Panama|Central America|Americas|high|8.5|-80.8
GU|Guam|Micronesia|Oceania|high|13.4|144.8
BB|Barbados|Caribbean|Americas|high|13.2|-59.5
PR|Puerto Rico|Caribbean|Americas|high|18.2|-66.6
GB|United Kingdom|Northern Europe|Europe|high|55.4|-3.4
IE|Ireland|Northern Europe|Europe|high|53.4|-8.2
FR|France|Western Europe|Europe|high|46.2|2.2
DE|Germany|Western Europe|Europe|high|51.2|10.5
NL|Netherlands|Western Europe|Europe|high|52.1|5.3
BE|Belgium|Western Europe|Europe|high|50.5|4.5
LU|Luxembourg|Western Europe|Europe|high|49.8|6.1
CH|Switzerland|Western Europe|Europe|high|46.8|8.2
AT|Austria|Western Europe|Europe|high|47.5|14.6
IT|Italy|Southern Europe|Europe|high|41.9|12.6
ES|Spain|Southern Europe|Europe|high|40.5|-3.7
PT|Portugal|Southern Europe|Europe|high|39.4|-8.2
GR|Greece|Southern Europe|Europe|high|39.1|21.8
MT|Malta|Southern Europe|Europe|high|35.9|14.4
CY|Cyprus|Western Asia|Asia|high|35.1|33.4
HR|Croatia|Southern Europe|Europe|high|45.1|15.2
SI|Slovenia|Southern Europe|Europe|high|46.2|14.9
RS|Serbia|Southern Europe|Europe|upper-middle|44.0|21.0
BA|Bosnia and Herzegovina|Southern Europe|Europe|upper-middle|43.9|17.7
ME|Montenegro|Southern Europe|Europe|upper-middle|42.7|19.4
MK|North Macedonia|Southern Europe|Europe|upper-middle|41.6|21.7
AL|Albania|Southern Europe|Europe|upper-middle|41.2|20.2
DK|Denmark|Northern Europe|Europe|high|56.3|9.5
NO|Norway|Northern Europe|Europe|high|60.5|8.5
SE|Sweden|Northern Europe|Europe|high|60.1|18.6
FI|Finland|Northern Europe|Europe|high|61.9|25.7
IS|Iceland|Northern Europe|Europe|high|64.9|-19.0
EE|Estonia|Northern Europe|Europe|high|58.6|25.0
LV|Latvia|Northern Europe|Europe|high|56.9|24.6
LT|Lithuania|Northern Europe|Europe|high|55.2|23.9
PL|Poland|Eastern Europe|Europe|high|51.9|19.1
CZ|Czechia|Eastern Europe|Europe|high|49.8|15.5
SK|Slovakia|Eastern Europe|Europe|high|48.7|19.7
HU|Hungary|Eastern Europe|Europe|high|47.2|19.5
RO|Romania|Eastern Europe|Europe|high|45.9|25.0
BG|Bulgaria|Eastern Europe|Europe|high|42.7|25.5
MD|Moldova|Eastern Europe|Europe|upper-middle|47.4|28.4
UA|Ukraine|Eastern Europe|Europe|upper-middle|48.4|31.2
BY|Belarus|Eastern Europe|Europe|upper-middle|53.7|28.0
RU|Russia|Eastern Europe|Europe|high|61.5|105.3
GE|Georgia|Western Asia|Asia|upper-middle|42.3|43.4
AM|Armenia|Western Asia|Asia|upper-middle|40.1|45.0
AZ|Azerbaijan|Western Asia|Asia|upper-middle|40.1|47.6
TR|Turkey|Western Asia|Asia|upper-middle|39.0|35.2
IL|Israel|Western Asia|Asia|high|31.0|34.9
PS|Palestine|Western Asia|Asia|lower-middle|31.9|35.2
LB|Lebanon|Western Asia|Asia|lower-middle|33.9|35.9
SY|Syria|Western Asia|Asia|low|34.8|39.0
JO|Jordan|Western Asia|Asia|lower-middle|30.6|36.2
IQ|Iraq|Western Asia|Asia|upper-middle|33.2|43.7
IR|Iran|Southern Asia|Asia|upper-middle|32.4|53.7
SA|Saudi Arabia|Western Asia|Asia|high|23.9|45.1
AE|United Arab Emirates|Western Asia|Asia|high|23.4|53.8
QA|Qatar|Western Asia|Asia|high|25.4|51.2
KW|Kuwait|Western Asia|Asia|high|29.3|47.5
BH|Bahrain|Western Asia|Asia|high|26.0|50.6
OM|Oman|Western Asia|Asia|high|21.5|55.9
YE|Yemen|Western Asia|Asia|low|15.6|48.5
SD|Sudan|Northern Africa|Africa|low|12.9|30.2
EG|Egypt|Northern Africa|Africa|lower-middle|26.8|30.8
MA|Morocco|Northern Africa|Africa|lower-middle|31.8|-7.1
DZ|Algeria|Northern Africa|Africa|upper-middle|28.0|1.7
TN|Tunisia|Northern Africa|Africa|lower-middle|33.9|9.5
LY|Libya|Northern Africa|Africa|upper-middle|26.3|17.2
NG|Nigeria|Western Africa|Africa|lower-middle|9.1|8.7
GH|Ghana|Western Africa|Africa|lower-middle|7.9|-1.0
SN|Senegal|Western Africa|Africa|lower-middle|14.5|-14.5
CI|Cote d'Ivoire|Western Africa|Africa|lower-middle|7.5|-5.5
KE|Kenya|Eastern Africa|Africa|lower-middle|-0.0|37.9
ET|Ethiopia|Eastern Africa|Africa|low|9.1|40.5
TZ|Tanzania|Eastern Africa|Africa|lower-middle|-6.4|34.9
UG|Uganda|Eastern Africa|Africa|low|1.4|32.3
RW|Rwanda|Eastern Africa|Africa|low|-1.9|29.9
ZA|South Africa|Southern Africa|Africa|upper-middle|-30.6|22.9
NA|Namibia|Southern Africa|Africa|upper-middle|-22.9|18.5
BW|Botswana|Southern Africa|Africa|upper-middle|-22.3|24.7
ZW|Zimbabwe|Eastern Africa|Africa|lower-middle|-19.0|29.2
ZM|Zambia|Eastern Africa|Africa|lower-middle|-13.1|27.8
AO|Angola|Middle Africa|Africa|lower-middle|-11.2|17.9
CD|DR Congo|Middle Africa|Africa|low|-4.0|21.8
CN|China|Eastern Asia|Asia|upper-middle|35.9|104.2
HK|Hong Kong|Eastern Asia|Asia|high|22.3|114.2
MO|Macao|Eastern Asia|Asia|high|22.2|113.5
TW|Taiwan|Eastern Asia|Asia|high|23.7|121.0
JP|Japan|Eastern Asia|Asia|high|36.2|138.3
KR|South Korea|Eastern Asia|Asia|high|35.9|127.8
KP|North Korea|Eastern Asia|Asia|low|40.3|127.5
MN|Mongolia|Eastern Asia|Asia|upper-middle|46.9|103.8
IN|India|Southern Asia|Asia|lower-middle|20.6|79.0
PK|Pakistan|Southern Asia|Asia|lower-middle|30.4|69.3
BD|Bangladesh|Southern Asia|Asia|lower-middle|23.7|90.4
LK|Sri Lanka|Southern Asia|Asia|lower-middle|7.9|80.8
BT|Bhutan|Southern Asia|Asia|lower-middle|27.5|90.4
NP|Nepal|Southern Asia|Asia|lower-middle|28.4|84.1
AF|Afghanistan|Southern Asia|Asia|low|33.9|67.7
KZ|Kazakhstan|Central Asia|Asia|upper-middle|48.0|66.9
UZ|Uzbekistan|Central Asia|Asia|lower-middle|41.4|64.6
KG|Kyrgyzstan|Central Asia|Asia|lower-middle|41.2|74.8
TJ|Tajikistan|Central Asia|Asia|lower-middle|38.9|71.3
VN|Vietnam|South-eastern Asia|Asia|lower-middle|14.1|108.3
TH|Thailand|South-eastern Asia|Asia|upper-middle|15.9|100.9
MY|Malaysia|South-eastern Asia|Asia|upper-middle|4.2|101.9
BN|Brunei|South-eastern Asia|Asia|high|4.5|114.7
SG|Singapore|South-eastern Asia|Asia|high|1.35|103.8
ID|Indonesia|South-eastern Asia|Asia|upper-middle|-0.8|113.9
PH|Philippines|South-eastern Asia|Asia|lower-middle|12.9|121.8
MM|Myanmar|South-eastern Asia|Asia|lower-middle|21.9|96.0
KH|Cambodia|South-eastern Asia|Asia|lower-middle|12.6|105.0
LA|Laos|South-eastern Asia|Asia|lower-middle|19.9|102.5
AU|Australia|Australia and New Zealand|Oceania|high|-25.3|133.8
NZ|New Zealand|Australia and New Zealand|Oceania|high|-40.9|174.9
PG|Papua New Guinea|Melanesia|Oceania|lower-middle|-6.3|143.9
FJ|Fiji|Melanesia|Oceania|upper-middle|-17.7|178.1"""
out = {}
for line in R.strip().splitlines():
    iso, name, sub, reg, inc, lat, lon = line.split("|")
    out[iso] = {"name": name, "region": reg, "subregion": sub,
                "development": "advanced" if iso in ADV else "emerging-developing",
                "income": inc, "lat": float(lat), "lon": float(lon)}
doc = {"$comment": "development: IMF WEO advanced vs emerging & developing economies. income: World Bank FY2026 income groups (verify edge cases). lat/lon: approximate centroids for map placement.",
       "sources": ["https://www.imf.org/en/Publications/WEO/weo-database/2025/april/groups-and-aggregates",
                   "https://datahelpdesk.worldbank.org/knowledgebase/articles/906519-world-bank-country-and-lending-groups"],
       "countries": out}
json.dump(doc, open("data/shared/countries.json", "w"), indent=1)
print(len(out), "countries")
