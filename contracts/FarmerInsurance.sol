// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract FarmerInsurance {
    
    // Struct for farm plot coordinates
    struct Coordinates {
        string latitude;
        string longitude;
    }
    
    // Struct for insurance pack
    struct InsurancePack {
        string packName;
        uint premiumAmount;
        uint coverageAmount;
        uint durationInDays;
    }
    
    // Struct for farmer
    struct Farmer {
        string name;
        string crop;
        Coordinates farmLocation;
        bool isRegistered;
        uint registrationTime;
    }
    
    // Struct for insurance policy
    struct Policy {
        uint packId;
        uint startTime;
        uint endTime;
        bool isActive;
        bool hasClaimed;
        uint claimAmount;
    }
    
    // State variables
    address public insurer;
    uint public packCounter;
    
    // Mappings
    mapping(address => Farmer) public farmers;
    mapping(address => Policy) public policies;
    mapping(uint => InsurancePack) public insurancePacks;
    
    // Events
    event FarmerRegistered(address indexed farmer, string name, string crop);
    event InsurancePackCreated(uint indexed packId, string packName, uint premium, uint coverage);
    event PolicyPurchased(address indexed farmer, uint packId, uint endTime);
    event ClaimFiled(address indexed farmer, uint claimAmount);
    event ClaimApproved(address indexed farmer, uint claimAmount);
    
    // Modifiers
    modifier onlyInsurer() {
        require(msg.sender == insurer, "Only insurer can call this");
        _;
    }
    
    modifier onlyRegisteredFarmer() {
        require(farmers[msg.sender].isRegistered, "Farmer not registered");
        _;
    }
    
    modifier hasActivePolicy() {
        require(policies[msg.sender].isActive, "No active policy");
        require(block.timestamp <= policies[msg.sender].endTime, "Policy expired");
        _;
    }
    
    constructor() {
        insurer = msg.sender;
        packCounter = 0;
        
        // Create some default insurance packs
        createInsurancePack("Basic Plan", 0.01 ether, 0.5 ether, 180);
        createInsurancePack("Standard Plan", 0.05 ether, 2 ether, 365);
        createInsurancePack("Premium Plan", 0.1 ether, 5 ether, 365);
    }
    
    // Function to register farmer
    function registerFarmer(
        string memory _name,
        string memory _crop,
        string memory _latitude,
        string memory _longitude
    ) public {
        require(!farmers[msg.sender].isRegistered, "Already registered");
        require(bytes(_name).length > 0, "Name cannot be empty");
        require(bytes(_crop).length > 0, "Crop cannot be empty");
        
        farmers[msg.sender] = Farmer({
            name: _name,
            crop: _crop,
            farmLocation: Coordinates(_latitude, _longitude),
            isRegistered: true,
            registrationTime: block.timestamp
        });
        
        emit FarmerRegistered(msg.sender, _name, _crop);
    }
    
    // Function to create insurance pack (only insurer)
    function createInsurancePack(
        string memory _packName,
        uint _premiumAmount,
        uint _coverageAmount,
        uint _durationInDays
    ) public onlyInsurer {
        insurancePacks[packCounter] = InsurancePack({
            packName: _packName,
            premiumAmount: _premiumAmount,
            coverageAmount: _coverageAmount,
            durationInDays: _durationInDays
        });
        
        emit InsurancePackCreated(packCounter, _packName, _premiumAmount, _coverageAmount);
        packCounter++;
    }
    
    // Function to purchase insurance policy
    function purchasePolicy(uint _packId) public payable onlyRegisteredFarmer {
        require(_packId < packCounter, "Invalid pack ID");
        require(!policies[msg.sender].isActive, "Already has active policy");
        
        InsurancePack memory pack = insurancePacks[_packId];
        require(msg.value >= pack.premiumAmount, "Insufficient premium amount");
        
        uint endTime = block.timestamp + (pack.durationInDays * 1 days);
        
        policies[msg.sender] = Policy({
            packId: _packId,
            startTime: block.timestamp,
            endTime: endTime,
            isActive: true,
            hasClaimed: false,
            claimAmount: 0
        });
        
        emit PolicyPurchased(msg.sender, _packId, endTime);
    }
    
    // Function to file a claim
    function fileClaim() public onlyRegisteredFarmer hasActivePolicy {
        require(!policies[msg.sender].hasClaimed, "Already claimed");
        
        Policy storage policy = policies[msg.sender];
        InsurancePack memory pack = insurancePacks[policy.packId];
        
        policy.hasClaimed = true;
        policy.claimAmount = pack.coverageAmount;
        policy.isActive = false;
        
        emit ClaimFiled(msg.sender, pack.coverageAmount);
    }
    
    // Function to approve claim and pay (only insurer)
    function approveClaim(address _farmer) public onlyInsurer {
        require(farmers[_farmer].isRegistered, "Farmer not registered");
        require(policies[_farmer].hasClaimed, "No claim filed");
        require(policies[_farmer].claimAmount > 0, "No claim amount");
        
        uint claimAmount = policies[_farmer].claimAmount;
        policies[_farmer].claimAmount = 0;
        
        // Transfer the claim amount to farmer
        payable(_farmer).transfer(claimAmount);
        
        emit ClaimApproved(_farmer, claimAmount);
    }
    
    // Function to get farmer details
    function getFarmer(address _farmerAddress) public view returns (
        string memory name,
        string memory crop,
        string memory latitude,
        string memory longitude,
        bool isRegistered
    ) {
        Farmer memory farmer = farmers[_farmerAddress];
        return (
            farmer.name,
            farmer.crop,
            farmer.farmLocation.latitude,
            farmer.farmLocation.longitude,
            farmer.isRegistered
        );
    }
    
    // Function to get policy details
    function getPolicy(address _farmerAddress) public view returns (
        uint packId,
        uint startTime,
        uint endTime,
        bool isActive,
        bool hasClaimed,
        uint claimAmount
    ) {
        Policy memory policy = policies[_farmerAddress];
        return (
            policy.packId,
            policy.startTime,
            policy.endTime,
            policy.isActive,
            policy.hasClaimed,
            policy.claimAmount
        );
    }
    
    // Function to get insurance pack details
    function getInsurancePack(uint _packId) public view returns (
        string memory packName,
        uint premiumAmount,
        uint coverageAmount,
        uint durationInDays
    ) {
        require(_packId < packCounter, "Invalid pack ID");
        InsurancePack memory pack = insurancePacks[_packId];
        return (
            pack.packName,
            pack.premiumAmount,
            pack.coverageAmount,
            pack.durationInDays
        );
    }
    
    // Function to check if policy is expired
    function isPolicyExpired(address _farmer) public view returns (bool) {
        if (!policies[_farmer].isActive) return true;
        return block.timestamp > policies[_farmer].endTime;
    }
    
    // Function to get contract balance
    function getContractBalance() public view returns (uint) {
        return address(this).balance;
    }
    
    // Function to deposit funds (for insurer to fund claims)
    function depositFunds() public payable onlyInsurer {}
    
    // Receive function to accept ETH
    receive() external payable {}
}
