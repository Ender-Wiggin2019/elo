/*
 * @Author: Ender-Wiggin
 * @Date: 2025-01-28 13:44:11
 * @LastEditors: Ender-Wiggin
 * @LastEditTime: 2025-01-29 18:02:00
 * @Description:
 */
import {CardName} from '../../../common/cards/CardName';
import {ModuleManifest} from '../ModuleManifest';
import {WeylandYutani} from './WeylandYutani';
import {ShinraTech} from './ShinraTech';
import {Tyrell} from './Tyrell';
import {MiningCorp} from './MiningCorp';
import {ScolexIndustries} from './ScolexIndustries';
import {Protogen} from './Protogen';
import {IntegratedMicroorganisms} from './IntegratedMicroorganisms';
import {BuyNLarge} from './BuyNLarge';
import {Rda} from './Rda';
import {ArkNova} from './ArkNova';
import {Thermopoli} from './Thermopoli';
import {EliteTech} from './EliteTech';
import {SolarPlant} from './SolarPlant';
import {PoliticalReform} from './PoliticalReform';
import {StarlinkDrifter} from './StarlinkDrifter';
import {Prowler} from './Prowler';
import {MirrorCoat} from './MirrorCoat';
import {GreenRing} from './GreenRing';
import {EnergySavingEcology} from './EnergySavingEcology';
import {GreenLeafDance} from './GreenLeafDance';
import {RaincatScientificProbe} from './RaincatScientificProbe';
import {StrategicRetrieval} from './StrategicRetrieval';
import {PlanetaryMeteorHarvesters} from './PlanetaryMeteorHarvesters';
import {UniqueItemBounty} from './UniqueItemBounty';
// import {EarthCatCult} from './EarthCatCult';
import {CityPowerShift} from './CityPowerShift';
import {DualOrbitLeap} from './DualOrbitLeap';
import {FloralBloomSurge} from './FloralBloomSurge';
import {UniversalResourceConverter} from './UniversalResourceConverter';
import {LandHarvest} from './LandHarvest';
import {ResearchAccelerator} from './ResearchAccelerator';
import {ConstructionAid} from './ConstructionAid';
import {PolarAnimals} from './PolarAnimals';
import {Omnivore} from './Omnivore';
import {MoltenReserve} from './MoltenReserve';
import {LostBounty} from './LostBounty';
import {AtmosphericOrbit} from './AtmosphericOrbit';
import {MeteoriteLakeside} from './MeteoriteLakeside';
import {DustCombustion} from './DustCombustion';
import {SalvageSwap} from './SalvageSwap';
import {ThermophilicAnimals} from './ThermophilicAnimals';
import {SymbioticIndustrialStation} from './SymbioticIndustrialStation';
import {OrbitalDocking} from './OrbitalDocking';
import {GreenhouseEffect} from './GreenhouseEffect';
import {ShadowCabinet} from './ShadowCabinet';
import {GridOptimization} from './GridOptimization';
import {TerraformingRobots} from './TerraformingRobots';
import {VeinShield} from './VeinShield';
import {GlobalDiscount} from './GlobalDiscount';
import {RedPlanetOceans} from './RedPlanetOceans';
import {OrbitalMissiles} from './OrbitalMissiles';
import {GeothermalSmelter} from './GeothermalSmelter';
import {MycelialSpread} from './MycelialSpread';
import {MiningProfitChain} from './MiningProfitChain';
import {HeatwaveAssault} from './HeatwaveAssault';
import {StarlightAlchemyTitanium} from './StarlightAlchemyTitanium';
import {SymbioticEcosystem} from './SymbioticEcosystem';
import {BiotechBlueprintInnovation} from './BiotechBlueprintInnovation';
import {SpeciesPropagation} from './SpeciesPropagation';
import {MeteoricAggregates} from './MeteoricAggregates';
import {PoliticalLobbying} from './PoliticalLobbying';
import {ScienceCountercurrent} from './ScienceCountercurrent';
import {TechnologicalReserves} from './TechnologicalReserves';
import {MeteoriteArc} from './MeteoriteArc';
import {TechnologicalSeedlings} from './TechnologicalSeedlings';
import {AntarcticLanternfish} from './AntarcticLanternfish';
import {OmniHorizon} from './OmniHorizon';
import {SparkfireEcology} from './SparkfireEcology';
import {QuantumLeap} from './QuantumLeap';
import {GalileoMatrix} from './GalileoMatrix';
import {CloudHorizonPolitics} from './CloudHorizonPolitics';
import {GreenEarthSurvey} from './GreenEarthSurvey';
import {GeomagneticSymbiosis} from './GeomagneticSymbiosis';
import {GeoPulseEnergy} from './GeoPulseEnergy';
import {OuterRingLichenTree} from './OuterRingLichenTree';
import {QuantumPreview} from './QuantumPreview';
import {InterplanetaryThinkTank} from './InterplanetaryThinkTank';
import {ThermalCloudCondensation} from './ThermalCloudCondensation';
import {MeteorEnergyRefining} from './MeteorEnergyRefining';
import {PlasmaFurnace} from './PlasmaFurnace';
import {TidalForestry} from './TidalForestry';

export const COMMISSION_CARD_MANIFEST = new ModuleManifest({
  module: 'commission',
  corporationCards: {
    [CardName.WEYLAND_YUTANI]: {Factory: WeylandYutani}, // XB1
    [CardName.SHINRA_TECH]: {Factory: ShinraTech}, // XB2
    [CardName.TYRELL]: {Factory: Tyrell}, // XB3
    [CardName.MINING_CORP]: {Factory: MiningCorp}, // XB4
    [CardName.SCOLEX_INDUSTRIES]: {Factory: ScolexIndustries}, // XB5
    [CardName.PROTOGEN]: {Factory: Protogen}, // XB6
    [CardName.INTEGRATED_MICROORGANISMS]: {Factory: IntegratedMicroorganisms}, // XB7
    [CardName.BUY_N_LARGE]: {Factory: BuyNLarge}, // XB8
    [CardName.RDA]: {Factory: Rda}, // XB9
    [CardName.ARK_NOVA]: {Factory: ArkNova}, // XB10
    [CardName.THERMOPOLI]: {Factory: Thermopoli, compatibility: 'turmoil'}, // XB12
    [CardName.ELITETECH]: {Factory: EliteTech}, // XB13
    [CardName.SOLARPLANT]: {Factory: SolarPlant}, // XB14
    [CardName.POLITICALREFORM]: {Factory: PoliticalReform}, // XB15
    [CardName.STARLINKDRIFTER]: {Factory: StarlinkDrifter}, // XB16
    [CardName.PROWLER]: {Factory: Prowler}, // XB17
    [CardName.MIRRORCOAT]: {Factory: MirrorCoat}, // XB18
    [CardName.GREENRING]: {Factory: GreenRing}, // XB19
    [CardName.ENERGY_SAVING_ECOLOGY]: {Factory: EnergySavingEcology}, // XB20
    [CardName.GREEN_LEAF_DANCE]: {Factory: GreenLeafDance}, // XB21
    [CardName.RAINCAT_SCIENTIFIC_PROBE]: {Factory: RaincatScientificProbe}, // XB22
    // [CardName.EARTHCATCULT]: {Factory: EarthCatCult, compatibility: 'ares'}, // XB23
    [CardName.DUAL_ORBIT_LEAP]: {Factory: DualOrbitLeap}, // XB24
    [CardName.ATMOSPHERIC_ORBIT]: {Factory: AtmosphericOrbit, compatibility: ['venus', 'colonies']}, // XB25
    [CardName.METEORITE_LAKESIDE]: {Factory: MeteoriteLakeside}, // XB26
    [CardName.METEORIC_AGGREGATES]: {Factory: MeteoricAggregates}, // XB85
    [CardName.OMNI_HORIZON]: {Factory: OmniHorizon}, // XB92
    [CardName.SPARKFIRE_ECOLOGY]: {Factory: SparkfireEcology}, // XB93
    [CardName.QUANTUM_LEAP]: {Factory: QuantumLeap}, // XB94
    [CardName.GEOMAGNETIC_SYMBIOSIS]: {Factory: GeomagneticSymbiosis, compatibility: 'ares'}, // XB98
    [CardName.GEOPULSE_ENERGY]: {Factory: GeoPulseEnergy, compatibility: 'ares'}, // XB99
    [CardName.INTERPLANETARY_THINK_TANK]: {Factory: InterplanetaryThinkTank, compatibility: 'turmoil'}, // XB102
    [CardName.TIDAL_FORESTRY]: {Factory: TidalForestry}, // XB106
  },
  preludeCards: {
  },
  projectCards: {
    [CardName.STRATEGIC_RETRIEVAL]: {Factory: StrategicRetrieval}, // XB51
    [CardName.PLANETARY_METEOR_HARVESTERS]: {Factory: PlanetaryMeteorHarvesters}, // XB52
    [CardName.UNIQUE_ITEM_BOUNTY]: {Factory: UniqueItemBounty}, // XB53
    [CardName.FLORAL_BLOOM_SURGE]: {Factory: FloralBloomSurge}, // XB54
    [CardName.UNIVERSAL_RESOURCE_CONVERTER]: {Factory: UniversalResourceConverter}, // XB55
    [CardName.CITY_POWER_SHIFT]: {Factory: CityPowerShift}, // XB56
    [CardName.LAND_HARVEST]: {Factory: LandHarvest, compatibility: 'ares'}, // XB57
    [CardName.RESEARCH_ACCELERATOR]: {Factory: ResearchAccelerator}, // XB58
    [CardName.CONSTRUCTION_AID]: {Factory: ConstructionAid}, // XB59
    [CardName.POLAR_ANIMALS]: {Factory: PolarAnimals, compatibility: 'ares'}, // XB60
    [CardName.OMNIVORE]: {Factory: Omnivore}, // XB61
    [CardName.MOLTEN_RESERVE]: {Factory: MoltenReserve}, // XB62
    [CardName.LOST_BOUNTY]: {Factory: LostBounty}, // XB63
    [CardName.DUST_COMBUSTION]: {Factory: DustCombustion, compatibility: 'venus'}, // XB64
    [CardName.SALVAGE_SWAP]: {Factory: SalvageSwap, compatibility: 'turmoil'}, // XB65
    [CardName.THERMOPHILIC_ANIMALS]: {Factory: ThermophilicAnimals, compatibility: 'turmoil'}, // XB66
    [CardName.SYMBIOTIC_INDUSTRIAL_STATION]: {Factory: SymbioticIndustrialStation}, // XB67
    [CardName.ORBITAL_DOCKING]: {Factory: OrbitalDocking, compatibility: ['colonies', 'turmoil']}, // XB68
    [CardName.GREENHOUSE_EFFECT]: {Factory: GreenhouseEffect}, // XB69
    [CardName.SHADOW_CABINET]: {Factory: ShadowCabinet}, // XB70
    [CardName.GRID_OPTIMIZATION]: {Factory: GridOptimization}, // XB71
    [CardName.TERRAFORMING_ROBOTS_COMMISSION]: {Factory: TerraformingRobots}, // XB72
    [CardName.VEIN_SHIELD]: {Factory: VeinShield}, // XB73
    [CardName.GLOBAL_DISCOUNT]: {Factory: GlobalDiscount}, // XB74
    [CardName.RED_PLANET_OCEANS]: {Factory: RedPlanetOceans}, // XB75
    [CardName.ORBITAL_MISSILES]: {Factory: OrbitalMissiles}, // XB76
    [CardName.GEOTHERMAL_SMELTER]: {Factory: GeothermalSmelter, compatibility: 'turmoil'}, // XB77
    [CardName.MYCELIAL_SPREAD]: {Factory: MycelialSpread}, // XB78
    [CardName.MINING_PROFIT_CHAIN]: {Factory: MiningProfitChain, compatibility: 'turmoil'}, // XB79
    [CardName.HEATWAVE_ASSAULT]: {Factory: HeatwaveAssault}, // XB80
    [CardName.STARLIGHT_ALCHEMY_TITANIUM]: {Factory: StarlightAlchemyTitanium}, // XB81
    [CardName.SYMBIOTIC_ECOSYSTEM]: {Factory: SymbioticEcosystem, compatibility: 'turmoil'}, // XB82
    [CardName.BIOTECH_BLUEPRINT_INNOVATION]: {Factory: BiotechBlueprintInnovation}, // XB83
    [CardName.SPECIES_PROPAGATION]: {Factory: SpeciesPropagation}, // XB84
    [CardName.POLITICAL_LOBBYING]: {Factory: PoliticalLobbying, compatibility: 'turmoil'}, // XB86
    [CardName.SCIENCE_COUNTERCURRENT]: {Factory: ScienceCountercurrent, compatibility: 'turmoil'}, // XB87
    [CardName.TECHNOLOGICAL_RESERVES]: {Factory: TechnologicalReserves}, // XB88
    [CardName.METEORITE_ARC]: {Factory: MeteoriteArc}, // XB89
    [CardName.TECHNOLOGICAL_SEEDLINGS]: {Factory: TechnologicalSeedlings}, // XB90
    [CardName.ANTARCTIC_LANTERNFISH]: {Factory: AntarcticLanternfish}, // XB91
    [CardName.GALILEO_MATRIX]: {Factory: GalileoMatrix}, // XB95
    [CardName.CLOUD_HORIZON_POLITICS]: {Factory: CloudHorizonPolitics, compatibility: ['venus', 'turmoil']}, // XB96
    [CardName.GREEN_EARTH_SURVEY]: {Factory: GreenEarthSurvey}, // XB97
    [CardName.OUTER_RING_LICHEN_TREE]: {Factory: OuterRingLichenTree}, // XB100
    [CardName.QUANTUM_PREVIEW]: {Factory: QuantumPreview}, // XB101
    [CardName.THERMAL_CLOUD_CONDENSATION]: {Factory: ThermalCloudCondensation, compatibility: 'venus'}, // XB103
    [CardName.METEOR_ENERGY_REFINING]: {Factory: MeteorEnergyRefining}, // XB104
    [CardName.PLASMA_FURNACE]: {Factory: PlasmaFurnace}, // XB105
  },
  globalEvents: {
  },
});
