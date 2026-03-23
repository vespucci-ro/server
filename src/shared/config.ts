export const Config = {
	InitialSpawn: { x: 198.0115966796875, y: -653.7716064453125, z: 43.14073181152344, heading: 132.82347106933594 },
	Trucking: {
		jobStartCooldownSeconds: 60, // Global cooldown in seconds — after someone starts, nobody else can start for this duration
	},
	Payday: {
		defaultSalary: 1000,        // Base salary for normal players
		factionPaychecks: {
			'Politia Romana': 8000,
			'Spital': 7000,
		} as Record<string, number>,
	},
	Factions: ['Politia Romana', 'Spital'],
	Medical: {
		BandageHealAmount: 20,
		MedkitHealAmount: 50
	},
	ThreeDMe: {
		Distance: 20.0, // Max distance to see 3D me messages
		Duration: 5000 // Duration in milliseconds
	},
	ArrestData: {
		arrest_animations: {
			dictionary: 'mp_arrest_paired',
			pairs: [
				{
					side: 'left',
					officer: 'cop_p2_back_left',
					suspect: 'crook_p2_back_left'
				},
				{
					side: 'right',
					officer: 'cop_p2_back_right',
					suspect: 'crook_p2_back_right'
				}
			],
			looping_states: {
				suspect_cuffed_idle: {
					dict: 'mp_arresting',
					anim: 'idle'
				},
				suspect_cuffed_walk: {
					dict: 'mp_arresting',
					anim: 'walk'
				}
			}
		}
	},
	UnCuff: {
		uncuff_animations: {
			officer: {
				dict: 'mp_arresting',
				anim: 'a_uncuff',
				description: 'Officer leaning down/forward to unlock the cuffs.'
			},
			suspect: {
				dict: 'mp_arrest_paired',
				anim: 'exit',
				description: "Suspect's hands being released and moving back to sides."
			},
			alternative_suspect: {
				dict: 'get_out_of_handcuffs',
				anim: 'get_out_of_handcuffs_at_m',
				description: 'A more fluid release animation if the paired exit looks stiff.'
			}
		}
	},
	Tax: {
		vehicleTaxRate: 0.01,
		quickSellRate: 0.40,
		defaultGarageSlots: {
			car: 5,
			motorcycle: 5,
			boat: 5,
			heli: 5,
			plane: 5,
			trailer: 5
		},
		shopVehiclesCanSell: false, // Whether vehicles bought from VC shop can be resold
	},
	AFK: {
		defaultMaxMinutes: 120,      // 2 ore - jucatori fara VIP
		vipMaxMinutes: {
			silver: 480,             // 8 ore
			gold: 960,               // 16 ore
			diamond: 1440,           // 24 ore
		},
		checkIntervalSeconds: 1,     // Cat de des verificam daca jucatorul e AFK
		triggerSeconds: 5 * 60 * 1000,          // Dupa cate secunde fara miscare se activeaza AFK
	},
	VIP: {
		silver: {
			label: 'Silver',
			chatColor: 'bg-gray-400',
			taxFree: true,
			addonGarageSlots: 2,
			paydayBonus: 500,
			jobBonus: 0.10,
		},
		gold: {
			label: 'Gold',
			chatColor: 'bg-yellow-500',
			taxFree: true,
			addonGarageSlots: 5,
			paydayBonus: 1500,
			jobBonus: 0.25,
		},
		diamond: {
			label: 'Diamond',
			chatColor: 'bg-cyan-400',
			taxFree: true,
			addonGarageSlots: 10,
			paydayBonus: 3000,
			jobBonus: 0.50,
		}
	} as Record<string, { label: string; chatColor: string; taxFree: boolean; addonGarageSlots: number; paydayBonus: number; jobBonus: number }>,
	WheelOfFortune: {
		SpinCostCash: 50000,
		SpinCostVC: 50,
		Prizes: [
			{ id: 'cash_15k', type: 'cash', amount: 15000, label: '15,000', icon: 'fas fa-dollar-sign', color: '#10b981', probability: 20 },
			{ id: 'vc_5', type: 'vc', amount: 5, label: '5 VC', icon: 'VC', color: '#ff3251', probability: 15 },
			{ id: 'cash_30k', type: 'cash', amount: 30000, label: '30,000', icon: 'fas fa-dollar-sign', color: '#34d399', probability: 10 },
			{ id: 'vc_1', type: 'vc', amount: 1, label: '1 VC', icon: 'VC', color: '#f43f5e', probability: 25 },
			{ id: 'cash_10k', type: 'cash', amount: 10000, label: '10,000', icon: 'fas fa-dollar-sign', color: '#059669', probability: 25 },
			{ id: 'car_roma', type: 'vehicle', model: 'roma', name: 'Turismo Roma', label: 'Turismo Roma', icon: '/assets/vimages/roma.png', color: '#fbbf24', probability: 1 },
			{ id: 'vc_10', type: 'vc', amount: 10, label: '10 VC', icon: 'VC', color: '#be123c', probability: 5 },
			{ id: 'cash_5k', type: 'cash', amount: 5000, label: '5,000', icon: 'fas fa-dollar-sign', color: '#047857', probability: 30 }
		]
	},
	Webhooks: {
		AdminLogs: 'https://discord.com/api/webhooks/1469818966737293322/590RLjyO4Dey4X3cvN-C1bnSDfhiVgeR2TgE_ATxiTYPBCAwY8BLG5IC9P8azp0QfGTa', // Admin actions (ban, kick, mute, etc.)
		BanAttempts: 'https://discord.com/api/webhooks/1469819028091572276/8v190kQ4bcH6DazcOX04AjrQczulWd1WKnhCEWVWBpS3UkJ58e8IFaUoLlmdr7dJ1H8q', // Banned player join attempts
		PlayerJoin: 'https://discord.com/api/webhooks/1469819065051648196/5ZN7w7jLYnvq6M-2VnpxJoZzWyVTWGhXNMR3qK0ElgfGe8nfgoIjGNsruB3ujPlTkWpk', // Player join/leave
		Transactions: 'https://discord.com/api/webhooks/1469819109083713698/is8DUYpfc0c-PfqSsRH8fF4yaI2Xr_tvMIKZT3uEmPvC5d33-867XSZC8QitYIDaFv2N', // Money transactions
		VehicleShop: 'https://discord.com/api/webhooks/1469819147230904382/pH3Zi_JqKwqIvXzvNDQfSBsSCGaiNcgD0LiM37br17ESJ1HwgZoTbfjV-5y8YMvLTEzu', // Vehicle purchases
		Punishments: 'https://discord.com/api/webhooks/1469819186246189230/iSiUBKi-9SnKmXOW2p4LdfPc3YGrhN91uN-IksNqjBwuIIfI10nj-zrOZC7CuhDqpmhT' // All punishments
	}
};
