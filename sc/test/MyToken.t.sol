// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Test} from "forge-std/Test.sol";
import {MyToken} from "../src/MyToken.sol";

contract MyTokenTest is Test {
    MyToken public token;
    address public deployer = address(1);
    address public alice = address(2);

    function setUp() public {
        vm.prank(deployer);
        token = new MyToken();
    }

    function test_DeployerReceivesSupply() public view {
        uint256 expected = 1_000_000 * 10 ** token.decimals();
        assertEq(token.balanceOf(deployer), expected);
    }

    function test_TransferTokens() public {
        uint256 amount = 500 * 10 ** token.decimals();
        vm.prank(deployer);
        token.transfer(alice, amount);
        assertEq(token.balanceOf(alice), amount);
        assertEq(token.balanceOf(deployer), (1_000_000 - 500) * 10 ** token.decimals());
    }

    function test_TransferRevertsOnInsufficientBalance() public {
        uint256 tooMuch = 2_000_000 * 10 ** token.decimals();
        vm.prank(deployer);
        vm.expectRevert();
        token.transfer(alice, tooMuch);
    }
}
