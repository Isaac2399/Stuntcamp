use crate::{Tanda, TandaClient};
use soroban_sdk::{
    testutils::Address as _,
    token::{StellarAssetClient, TokenClient},
    Address, Env,
};

fn mint(env: &Env, token: &Address, to: &Address, amount: i128) {
    StellarAssetClient::new(env, token).mint(to, &amount);
}

macro_rules! setup {
    ($env:ident, $farmer:ident, $token:ident, $tanda:ident, $usdc:ident) => {
        let $env = Env::default();
        $env.mock_all_auths();
        let $farmer = Address::generate(&$env);
        let issuer = Address::generate(&$env);
        let sac = $env.register_stellar_asset_contract_v2(issuer);
        let $token = sac.address();
        let contract_id = $env.register(Tanda, (&$farmer, &$token, &2_000_i128, &1_000_i128));
        let $tanda = TandaClient::new(&$env, &contract_id);
        StellarAssetClient::new(&$env, &$token).mint(&$farmer, &10_000);
        let $usdc = TokenClient::new(&$env, &$token);
    };
}

#[test]
fn base_sale_pays_fifty_dollars_back_with_six_of_profit() {
    setup!(env, farmer, token, tanda, usdc);
    let alice = Address::generate(&env);
    mint(&env, &token, &alice, 50);
    let others = Address::generate(&env);
    mint(&env, &token, &others, 950);

    tanda.deposit(&alice, &50);
    tanda.deposit(&others, &950);
    tanda.confirm_planting();
    assert_eq!(usdc.balance(&farmer), 10_000 + 400);

    tanda.deposit_sale(&2_300);
    tanda.settle();
    assert_eq!(tanda.claim(&alice), 56);
    assert_eq!(tanda.claim(&others), 1_064);
    assert_eq!(tanda.claim_farmer(), 1_780);
    assert_eq!(usdc.balance(&farmer), 10_000 + 400 + 1_780 - 2_300);
    assert_eq!(usdc.balance(&alice), 56);
}

#[test]
fn partial_pool_does_not_give_alice_anyone_elses_profit() {
    setup!(env, farmer, token, tanda, usdc);
    let alice = Address::generate(&env);
    mint(&env, &token, &alice, 50);
    tanda.deposit(&alice, &50);
    tanda.confirm_planting();
    tanda.deposit_sale(&2_300);
    tanda.settle();
    assert_eq!(tanda.claim(&alice), 56);
    assert_eq!(tanda.claim_farmer(), 2_274);
    assert_eq!(usdc.balance(&alice), 56);
    assert_eq!(usdc.balance(&farmer), 10_000 - 2_300 + 20 + 2_274);
}

#[test]
fn short_sale_returns_forty_on_a_fifty_deposit() {
    setup!(env, _farmer, token, tanda, usdc);
    let alice = Address::generate(&env);
    mint(&env, &token, &alice, 50);
    let others = Address::generate(&env);
    mint(&env, &token, &others, 950);
    tanda.deposit(&alice, &50);
    tanda.deposit(&others, &950);
    tanda.confirm_planting();
    tanda.deposit_sale(&1_600);
    tanda.settle();
    assert_eq!(tanda.claim(&alice), 40);
    assert_eq!(tanda.claim(&others), 760);
    assert_eq!(usdc.balance(&alice), 40);
}

#[test]
fn share_moves_to_another_address_without_a_new_price() {
    setup!(env, _farmer, token, tanda, usdc);
    let alice = Address::generate(&env);
    let bob = Address::generate(&env);
    mint(&env, &token, &alice, 50);
    tanda.deposit(&alice, &50);
    tanda.transfer_share(&alice, &bob, &50);
    assert_eq!(tanda.share(&alice), 0);
    assert_eq!(tanda.share(&bob), 50);
    tanda.confirm_planting();
    tanda.deposit_sale(&2_300);
    tanda.settle();
    assert_eq!(tanda.claim(&bob), 56);
    assert_eq!(usdc.balance(&bob), 56);
}

#[test]
#[should_panic]
fn deposit_cannot_pass_the_cap() {
    setup!(env, _farmer, token, tanda, _usdc);
    let alice = Address::generate(&env);
    mint(&env, &token, &alice, 1_001);
    tanda.deposit(&alice, &1_001);
}
