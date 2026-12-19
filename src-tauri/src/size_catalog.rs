use serde::Deserialize;
use std::sync::OnceLock;

#[derive(Debug, Clone, Deserialize)]
pub struct SizeCategory {
    pub key: String,
    pub label: String,
    pub group: String,
    pub order: i64,
}

#[derive(Debug, Deserialize)]
struct CategoriesFile {
    categories: Vec<SizeCategory>,
}

// Source unique partagee avec le frontend, comme catalog.json pour les
// mensurations : le meme fichier est importe par Vite cote React.
const CATEGORIES_JSON: &str = include_str!(concat!(
    env!("CARGO_MANIFEST_DIR"),
    "/../src/features/clothingSizes/categories.json"
));

static CATEGORIES: OnceLock<Vec<SizeCategory>> = OnceLock::new();

pub fn categories() -> &'static [SizeCategory] {
    CATEGORIES.get_or_init(|| {
        let parsed: CategoriesFile =
            serde_json::from_str(CATEGORIES_JSON).expect("categories.json invalide");
        parsed.categories
    })
}

pub fn find(key: &str) -> Option<&'static SizeCategory> {
    categories().iter().find(|c| c.key == key)
}

pub fn label_of(key: &str) -> String {
    find(key).map_or_else(|| key.to_string(), |c| c.label.clone())
}

pub fn order_of(key: &str) -> i64 {
    find(key).map_or(i64::MAX, |c| c.order)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn loads_categories_with_historical_keys() {
        for key in ["top", "shirt", "jacket", "pants", "shoes"] {
            assert!(find(key).is_some(), "{key} doit rester dans le catalogue");
        }
    }

    #[test]
    fn keys_are_unique() {
        let all = categories();
        let mut keys: Vec<&str> = all.iter().map(|c| c.key.as_str()).collect();
        keys.sort_unstable();
        keys.dedup();
        assert_eq!(keys.len(), all.len());
    }

    #[test]
    fn unknown_key_keeps_its_name_and_sorts_last() {
        assert_eq!(label_of("inconnue"), "inconnue");
        assert_eq!(order_of("inconnue"), i64::MAX);
        assert_eq!(label_of("top"), find("top").unwrap().label);
    }
}
