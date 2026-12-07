// Every Bokeh event is at the médiathèque, on one existing curated OA
// location (uid 12012029, confirmed by Cécile). There is nothing to resolve
// per event and no ext-id upsert to do — mapEvent sets `locationUid` from
// `constants.LOCATION_UID` directly. This file returns null on purpose;
// syncCore's location-upsert branch (`if (location)`) is simply never taken
// for this project.
export default function mapLocation() {
  return null;
}
