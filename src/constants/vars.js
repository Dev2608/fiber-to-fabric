module.exports = {
    COMPANY_TYPE :  ["sale", "purchase", "production"],
    BANK_ACCOUNT_TYPE : ['SAVINGS', 'CURRENT', "CC"],
    BEAM_CARD_STATUS : {
        RUNNING : 'running',
        FINISHED : 'finished',
    },
    INHOUSE_PRODUCTION_STATUS : {
        IN_STOCK : 'inStock',
        REWORK : "reWork",
        RECEIVED : "received",
        SOLD: "sold"
    },
    CREDIT_NOTE_TYPE : {
        YARN_SALE_RETURN: 'yarn_sale_return',
        BEAM_SALE_RETURN: 'beam_sale_return',
        SALE_RETURN: "sale_return",
        CLAIM : 'claim',
        DISCOUNT : 'discount',
        OTHER : 'other',
        LATE_PAYMENT : 'late'
    },
    DEBIT_NOTE_TYPE : {
        RECIIVE_SIZE_BEAM_RETURN :"recive_size_beam_return",
        PURCHASE_RETURN : "purchase_return",
        YARN_RETURN : "yarn_return",
        OTHER : "other",
        DISCOUNT : "discount_note",
        CLAIM : "claim_note"
    }, 
}


