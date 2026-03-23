import { PolyZone } from "@/miscs/polyzones";

let CAMP_TUTUN_1 = new PolyZone({
    id: "camptutun1",
    name: "camptutun1",
    points: [new mp.Vector3(1829.84, 4809.39, 0), new mp.Vector3(1891.60, 4869.24, 0), new mp.Vector3(1900.99, 4889.02, 0), new mp.Vector3(1928.03, 4917.29, 0), new mp.Vector3(1931.48, 4920.99, 0), new mp.Vector3(1933.39, 4920.81, 0), new mp.Vector3(1937.14, 4917.65, 0), new mp.Vector3(1960.37, 4893.76, 0), new mp.Vector3(1982.46, 4870.56, 0), new mp.Vector3(1984.79, 4866.73, 0), new mp.Vector3(1947.22, 4828.31, 0), new mp.Vector3(1910.44, 4791.95, 0), new mp.Vector3(1885.86, 4775.02, 0), new mp.Vector3(1876.62, 4768.71, 0), new mp.Vector3(1874.56, 4767.01, 0)],
    color: [0, 200, 255, 120] as [number, number, number, number],
    minZ: 40.96,
    maxZ: 62.96,
    options: { "preventEnter": false, "preventExit": false, "safezone": false, "speedLimit": 0, "noVehicles": false, "noFlyZone": false, "noRunning": false }
});

let CAMP_TUTUN_2 = new PolyZone({
    id: "camptutun2",
    name: "camptutun2",
    points: [new mp.Vector3(1976.20, 4901.01, 0), new mp.Vector3(2005.99, 4930.22, 0), new mp.Vector3(2044.86, 4969.45, 0), new mp.Vector3(2070.06, 4945.40, 0), new mp.Vector3(2096.89, 4918.50, 0), new mp.Vector3(2070.19, 4891.07, 0), new mp.Vector3(2055.23, 4875.85, 0), new mp.Vector3(2030.56, 4850.18, 0)],
    color: [0, 200, 255, 120] as [number, number, number, number],
    minZ: 11.88,
    maxZ: 63.88,
    options: { "preventEnter": false, "preventExit": false, "safezone": false, "speedLimit": 0, "noVehicles": false, "noFlyZone": false, "noRunning": false }
});


let CAMP_TUTUN_3 = new PolyZone({
    id: "camptutun3",
    name: "camptutun3",
    points: [new mp.Vector3(2076.09, 5184.32, 0), new mp.Vector3(2084.48, 5199.05, 0), new mp.Vector3(2092.25, 5203.54, 0), new mp.Vector3(2108.92, 5210.50, 0), new mp.Vector3(2130.49, 5213.61, 0), new mp.Vector3(2152.51, 5215.56, 0), new mp.Vector3(2170.04, 5211.05, 0), new mp.Vector3(2192.81, 5204.65, 0), new mp.Vector3(2221.32, 5193.87, 0), new mp.Vector3(2229.23, 5189.43, 0), new mp.Vector3(2256.29, 5176.83, 0), new mp.Vector3(2275.90, 5171.86, 0), new mp.Vector3(2289.62, 5170.48, 0), new mp.Vector3(2298.47, 5171.95, 0), new mp.Vector3(2304.57, 5169.95, 0), new mp.Vector3(2309.71, 5163.23, 0), new mp.Vector3(2320.25, 5149.80, 0), new mp.Vector3(2330.48, 5142.16, 0), new mp.Vector3(2346.67, 5125.48, 0), new mp.Vector3(2356.32, 5115.63, 0), new mp.Vector3(2345.99, 5104.74, 0), new mp.Vector3(2324.71, 5087.41, 0), new mp.Vector3(2291.95, 5054.90, 0), new mp.Vector3(2266.96, 5033.04, 0), new mp.Vector3(2257.36, 5025.37, 0), new mp.Vector3(2245.43, 5038.30, 0), new mp.Vector3(2225.01, 5021.19, 0)],
    color: [0, 200, 255, 120] as [number, number, number, number],
    minZ: 11.59,
    maxZ: 216.59,
    options: { "preventEnter": false, "preventExit": false, "safezone": false, "speedLimit": 0, "noVehicles": false, "noFlyZone": false, "noRunning": false }
});



export { CAMP_TUTUN_1, CAMP_TUTUN_2, CAMP_TUTUN_3 };