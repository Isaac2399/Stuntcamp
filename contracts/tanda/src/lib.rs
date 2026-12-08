#![no_std]

use soroban_sdk::{contract, contracterror, contractimpl, contracttype, token, Address, Env};

const RELEASE_BPS: i128 = 4_000;
const INVESTOR_PROFIT_BPS: i128 = 4_000;
const BPS: i128 = 10_000;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum TandaError {
    BadAmount = 1,
    Cap = 2,
    Settled = 3,
    NotSettled = 4,
    NoShare = 5,
    AlreadyClaimed = 6,
    SaleMissing = 7,
    BadTerms = 8,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct State {
    pub farmer: Address,
    pub token: Address,
    pub cost: i128,
    pub cap: i128,
    pub raised: i128,
    pub released: i128,
    pub planting_confirmed: bool,
    pub sale: i128,
    pub settled: bool,
    pub investor_payout_total: i128,
    pub farmer_claimed: bool,
}

#[contracttype]
enum Key {
    State,
    Share(Address),
    Claimed(Address),
}

#[contract]
pub struct Tanda;

#[contractimpl]
impl Tanda {
    pub fn __constructor(env: &Env, farmer: Address, token: Address, cost: i128, cap: i128) {
        farmer.require_auth();
        if cost <= 0 || cap <= 0 || cap > cost {
            panic_error(env, TandaError::BadTerms);
        }
        write_state(
            env,
            &State {
                farmer,
                token,
                cost,
                cap,
                raised: 0,
                released: 0,
                planting_confirmed: false,
                sale: 0,
                settled: false,
                investor_payout_total: 0,
                farmer_claimed: false,
            },
        );
    }

    pub fn deposit(env: &Env, from: Address, amount: i128) {
        from.require_auth();
        let mut state = read_state(env);
        assert_open(env, &state);
        if amount <= 0 {
            panic_error(env, TandaError::BadAmount);
        }
        let raised = state.raised.checked_add(amount).unwrap();
        if raised > state.cap {
            panic_error(env, TandaError::Cap);
        }

        transfer(&state.token, env, &from, &env.current_contract_address(), amount);
        let share = share_of(env, &from).checked_add(amount).unwrap();
        set_share(env, &from, share);
        state.raised = raised;

        if state.planting_confirmed {
            let release = bps(amount, RELEASE_BPS);
            if release > 0 {
                transfer(&state.token, env, &env.current_contract_address(), &state.farmer, release);
                state.released = state.released.checked_add(release).unwrap();
            }
        }
        write_state(env, &state);
    }

    pub fn transfer_share(env: &Env, from: Address, to: Address, amount: i128) {
        from.require_auth();
        let state = read_state(env);
        assert_open(env, &state);
        if amount <= 0 || from == to {
            panic_error(env, TandaError::BadAmount);
        }
        let from_share = share_of(env, &from);
        if amount > from_share {
            panic_error(env, TandaError::NoShare);
        }
        set_share(env, &from, from_share - amount);
        set_share(env, &to, share_of(env, &to).checked_add(amount).unwrap());
    }

    pub fn confirm_planting(env: &Env) {
        let mut state = read_state(env);
        state.farmer.require_auth();
        assert_open(env, &state);
        if state.planting_confirmed {
            return;
        }
        state.planting_confirmed = true;
        let release = bps(state.raised, RELEASE_BPS);
        if release > 0 {
            transfer(&state.token, env, &env.current_contract_address(), &state.farmer, release);
            state.released = release;
        }
        write_state(env, &state);
    }

    pub fn deposit_sale(env: &Env, amount: i128) {
        let mut state = read_state(env);
        state.farmer.require_auth();
        assert_open(env, &state);
        if amount <= 0 {
            panic_error(env, TandaError::BadAmount);
        }
        transfer(&state.token, env, &state.farmer, &env.current_contract_address(), amount);
        state.sale = state.sale.checked_add(amount).unwrap();
        write_state(env, &state);
    }

    pub fn settle(env: &Env) {
        let mut state = read_state(env);
        assert_open(env, &state);
        if state.sale == 0 && state.raised > 0 {
            panic_error(env, TandaError::SaleMissing);
        }
        state.settled = true;
        state.investor_payout_total = investors_total(state.sale, state.cost, state.cap, state.raised);
        write_state(env, &state);
    }

    pub fn claim(env: &Env, holder: Address) -> i128 {
        holder.require_auth();
        let state = read_state(env);
        if !state.settled {
            panic_error(env, TandaError::NotSettled);
        }
        if claimed(env, &holder) {
            panic_error(env, TandaError::AlreadyClaimed);
        }
        let share = share_of(env, &holder);
        if share == 0 {
            panic_error(env, TandaError::NoShare);
        }
        let payout = investor_payout(state.sale, state.cost, state.cap, share);
        set_claimed(env, &holder);
        if payout > 0 {
            transfer(&state.token, env, &env.current_contract_address(), &holder, payout);
        }
        payout
    }

    pub fn claim_farmer(env: &Env) -> i128 {
        let mut state = read_state(env);
        state.farmer.require_auth();
        if !state.settled {
            panic_error(env, TandaError::NotSettled);
        }
        if state.farmer_claimed {
            panic_error(env, TandaError::AlreadyClaimed);
        }
        let due = state
            .raised
            .checked_sub(state.released)
            .unwrap()
            .checked_add(state.sale)
            .unwrap()
            .checked_sub(state.investor_payout_total)
            .unwrap();
        state.farmer_claimed = true;
        write_state(env, &state);
        if due > 0 {
            transfer(&state.token, env, &env.current_contract_address(), &state.farmer, due);
        }
        due
    }

    pub fn state(env: &Env) -> State {
        read_state(env)
    }

    pub fn share(env: &Env, holder: Address) -> i128 {
        share_of(env, &holder)
    }

    pub fn preview(env: &Env, holder: Address) -> i128 {
        let state = read_state(env);
        let share = share_of(env, &holder);
        if state.settled {
            if claimed(env, &holder) {
                return 0;
            }
            return investor_payout(state.sale, state.cost, state.cap, share);
        }
        investor_payout(state.sale, state.cost, state.cap, share)
    }
}

fn investors_total(sale: i128, cost: i128, cap: i128, raised: i128) -> i128 {
    if raised == 0 {
        return 0;
    }
    if sale > cost {
        raised.checked_add(bps(mul_div(sale - cost, raised, cap), INVESTOR_PROFIT_BPS)).unwrap()
    } else {
        mul_div(sale, raised, cost)
    }
}

fn investor_payout(sale: i128, cost: i128, cap: i128, share: i128) -> i128 {
    if share == 0 {
        return 0;
    }
    if sale > cost {
        share.checked_add(bps(mul_div(sale - cost, share, cap), INVESTOR_PROFIT_BPS)).unwrap()
    } else {
        mul_div(sale, share, cost)
    }
}

fn bps(amount: i128, points: i128) -> i128 {
    mul_div(amount, points, BPS)
}

fn mul_div(amount: i128, numerator: i128, denominator: i128) -> i128 {
    amount.checked_mul(numerator).unwrap().checked_div(denominator).unwrap()
}

fn transfer(token_id: &Address, env: &Env, from: &Address, to: &Address, amount: i128) {
    token::TokenClient::new(env, token_id).transfer(from, to, &amount);
}

fn assert_open(env: &Env, state: &State) {
    if state.settled {
        panic_error(env, TandaError::Settled);
    }
}

fn panic_error(env: &Env, error: TandaError) -> ! {
    env.panic_with_error(error);
}

fn read_state(env: &Env) -> State {
    env.storage().instance().get(&Key::State).unwrap()
}

fn write_state(env: &Env, state: &State) {
    env.storage().instance().set(&Key::State, state);
}

fn share_of(env: &Env, holder: &Address) -> i128 {
    env.storage().persistent().get(&Key::Share(holder.clone())).unwrap_or(0)
}

fn set_share(env: &Env, holder: &Address, amount: i128) {
    let key = Key::Share(holder.clone());
    if amount == 0 {
        env.storage().persistent().remove(&key);
    } else {
        env.storage().persistent().set(&key, &amount);
    }
}

fn claimed(env: &Env, holder: &Address) -> bool {
    env.storage().persistent().get(&Key::Claimed(holder.clone())).unwrap_or(false)
}

fn set_claimed(env: &Env, holder: &Address) {
    env.storage().persistent().set(&Key::Claimed(holder.clone()), &true);
}

#[cfg(test)]
mod test;
