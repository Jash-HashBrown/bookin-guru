- determining a city : 
  1. remove extra spaces , convert to lowercase and strip annotations.
  2. normalize diacritics (EX : Kraków to Krakow)
  3. used npm package to fetch the cities from the country code

- limitations and assumuptions : 
  1. our validations depends on the data provided by the package so if a city is not regesiterd there we will lose the data for that city.
  2. there isnt any varifications of the city we are matching.(No cordinates and geo apis to verify)
  3. if the country code is wrong we wont receive any data.



- run :

use and put the env file provided in separately to maintain security.
    THEN 
 `npm install && npm start`

 - The api : 
 `http://localhost:5005/api/cities?country=PL&page=1&limit=10`