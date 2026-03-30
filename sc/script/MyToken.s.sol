// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Script, console} from "forge-std/Script.sol";
import {MyToken} from "../src/MyToken.sol";

contract MyTokenScript is Script {
    function run() public {
        vm.startBroadcast();
        MyToken token = new MyToken();
        console.log("MyToken desplegado en:", address(token));
        vm.stopBroadcast();
    }
}
