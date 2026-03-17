-- phpMyAdmin SQL Dump
-- version 3.4.5
-- http://www.phpmyadmin.net
--
-- Host: localhost
-- Generation Time: Feb 26, 2026 at 04:05 AM
-- Server version: 5.5.16
-- PHP Version: 5.3.8

SET SQL_MODE="NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;

--
-- Database: `online_business_website`
--

DELIMITER $$
--
-- Procedures
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `CalculateDiscount`(IN subtotal DECIMAL(10,2), OUT discount_percent DECIMAL(5,2))
BEGIN
    SELECT DiscountRatesc INTO discount_percent
    FROM discountrates
    WHERE BillingAmout <= subtotal
    ORDER BY BillingAmout DESC
    LIMIT 1;
    
    IF discount_percent IS NULL THEN
        SET discount_percent = 0;
    END IF;
END$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE IF NOT EXISTS `admin` (
  `Admin_ID` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Admin_ID`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=2 ;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`Admin_ID`, `username`, `email`, `password`, `created_at`) VALUES
(1, 'admin', 'admin@example.com', '123', '2026-02-26 03:22:47');

-- --------------------------------------------------------

--
-- Table structure for table `discountrates`
--

CREATE TABLE IF NOT EXISTS `discountrates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `BillingAmout` decimal(10,2) NOT NULL,
  `DiscountRatesc` decimal(5,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=8 ;

--
-- Dumping data for table `discountrates`
--

INSERT INTO `discountrates` (`id`, `BillingAmout`, `DiscountRatesc`, `created_at`) VALUES
(1, '0.00', '0.00', '2026-02-26 03:22:47'),
(2, '1000.00', '5.00', '2026-02-26 03:22:47'),
(3, '2000.00', '10.00', '2026-02-26 03:22:47'),
(4, '5000.00', '15.00', '2026-02-26 03:22:47'),
(5, '10000.00', '20.00', '2026-02-26 03:22:47'),
(6, '20000.00', '25.00', '2026-02-26 03:22:47'),
(7, '50000.00', '30.00', '2026-02-26 03:22:47');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE IF NOT EXISTS `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_desc` text,
  `product_price` decimal(10,2) NOT NULL,
  `product_image` varchar(255) DEFAULT NULL,
  `quantity` int(11) NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL,
  `status` enum('pending','processing','dispatched','delivered','cancelled') DEFAULT 'pending',
  `order_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `address` text NOT NULL,
  `phone` varchar(20) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_orders_user_id` (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_order_date` (`order_date`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=8 ;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `user_id`, `username`, `product_name`, `product_desc`, `product_price`, `product_image`, `quantity`, `total_price`, `status`, `order_date`, `address`, `phone`) VALUES
(3, 2, 'jane_smith', 'Laptop Backpack', 'Water-resistant laptop backpack with USB charging port', '49.99', NULL, 2, '99.98', 'pending', '2026-02-26 03:22:47', '456 Oak Ave, Los Angeles, CA 90001', '+1 555-987-6543'),
(4, 2, 'jane_smith', 'Yoga Mat', 'Non-slip exercise yoga mat with carrying strap', '29.99', NULL, 1, '29.99', 'dispatched', '2026-02-26 03:22:47', '456 Oak Ave, Los Angeles, CA 90001', '+1 555-987-6543'),
(5, 3, 'bob_wilson', 'Coffee Maker', 'Programmable coffee maker with thermal carafe', '79.99', NULL, 1, '79.99', 'delivered', '2026-02-26 03:22:47', '789 Pine Rd, Chicago, IL 60601', '+1 555-456-7890'),
(6, 1, 'safeer', 'Wireless Headphones', 'High-quality wireless headphones with noise cancellation', '99.99', NULL, 2, '199.98', 'processing', '2026-02-26 03:24:43', '123 Main St, New York, NY 10001', '+1 555-123-4567'),
(7, 1, 'safeer1', 'Wireless Headphones', 'High-quality wireless headphones with noise cancellation', '99.99', NULL, 3, '299.97', 'pending', '2026-02-26 03:56:38', 'Main St, New York, NY 10001', '+1 555-123-4567');

--
-- Triggers `orders`
--
DROP TRIGGER IF EXISTS `update_product_quantity_after_order`;
DELIMITER //
CREATE TRIGGER `update_product_quantity_after_order` AFTER INSERT ON `orders`
 FOR EACH ROW BEGIN
    UPDATE products 
    SET s_quantity = s_quantity - NEW.quantity
    WHERE product_name = NEW.product_name;
END
//
DELIMITER ;
DROP TRIGGER IF EXISTS `restore_product_quantity_after_cancel`;
DELIMITER //
CREATE TRIGGER `restore_product_quantity_after_cancel` AFTER UPDATE ON `orders`
 FOR EACH ROW BEGIN
    IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
        UPDATE products 
        SET s_quantity = s_quantity + NEW.quantity
        WHERE product_name = NEW.product_name;
    END IF;
END
//
DELIMITER ;

-- --------------------------------------------------------

--
-- Stand-in structure for view `order_statistics`
--
CREATE TABLE IF NOT EXISTS `order_statistics` (
`order_day` date
,`total_orders` bigint(21)
,`total_revenue` decimal(32,2)
,`avg_order_value` decimal(14,6)
,`pending_count` decimal(23,0)
,`processing_count` decimal(23,0)
,`dispatched_count` decimal(23,0)
,`delivered_count` decimal(23,0)
,`cancelled_count` decimal(23,0)
);
-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_code` varchar(50) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `product_desc` text,
  `price` decimal(10,2) NOT NULL,
  `type` varchar(100) DEFAULT NULL,
  `s_quantity` int(11) DEFAULT '0',
  `product_image` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_code` (`product_code`),
  KEY `idx_products_product_code` (`product_code`),
  KEY `idx_products_type` (`type`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=20 ;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `product_code`, `product_name`, `product_desc`, `price`, `type`, `s_quantity`, `product_image`, `created_at`) VALUES
(9, 'JWL001', 'Bridal Jewellery Set', 'Beautiful bridal jewellery set including necklace, earrings, and maang tikka. Perfect for weddings and special occasions.', '24999.99', 'Jewellery', 15, 'Bridal_Jewellery_Set.jpg', '2026-02-26 04:02:24'),
(10, 'JWL002', 'Gold Bracelet', 'Elegant gold bracelet with intricate design. 22k gold plated.', '5999.99', 'Jewellery', 25, 'Gold_Bracelet.jpg', '2026-02-26 04:02:24'),
(11, 'JWL003', 'Gold Nose Pin', 'Traditional gold nose pin with floral design. Lightweight and comfortable.', '1999.99', 'Jewellery', 50, 'Gold_Nose_Pin.jpg', '2026-02-26 04:02:24'),
(12, 'JWL004', 'Gold Plated Ring', 'Stylish gold plated ring with modern design. Adjustable size.', '1499.99', 'Jewellery', 40, 'gold_plated_ring.jpg', '2026-02-26 04:02:24'),
(13, 'JWL005', 'Kids Jewellery Set', 'Adorable jewellery set for kids. Safe and non-allergic materials.', '3499.99', 'Jewellery', 30, 'Kids_Jewellery_Set.jpg', '2026-02-26 04:02:24'),
(14, 'WCH001', 'Men''s Wrist Watch', 'Premium men''s wrist watch with leather strap. Water resistant.', '7999.99', 'Watches', 20, 'Men''s_Wrist_Watch.jpg', '2026-02-26 04:02:24'),
(15, 'JWL006', 'Ruby Pendant', 'Beautiful ruby pendant with gold chain. Natural ruby stone.', '8999.99', 'Jewellery', 18, 'Ruby_Pendant.jpg', '2026-02-26 04:02:24'),
(16, 'JWL007', 'Silver Heart Necklace', 'Elegant silver heart-shaped necklace. 925 sterling silver.', '4499.99', 'Jewellery', 35, 'Silver_Heart_Necklace.jpg', '2026-02-26 04:02:24'),
(18, 'JWL008', 'Stone Anklet', 'Traditional stone anklet with bell charms. Adjustable chain.', '1299.99', 'Jewellery', 45, 'Stone_Anklet.jpg', '2026-02-26 04:02:56'),
(19, '55', '555', '555', '5.00', 'Electronics', 5, '20260226090422_icon-192_copy.png', '2026-02-26 04:04:22');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `address` text,
  `phone` varchar(20) DEFAULT NULL,
  `profile_image` varchar(255) DEFAULT 'default-avatar.png',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_users_username` (`username`),
  KEY `idx_users_email` (`email`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=4 ;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `address`, `phone`, `profile_image`, `created_at`) VALUES
(1, 'safeer', 'safeer@example.com', '123', 'Main St, New York, NY 10001', '+1 555-123-4567', 'safeer_1772077743.png', '2026-02-26 03:22:47'),
(2, 'jane_smith', 'jane@example.com', 'user123', '456 Oak Ave, Los Angeles, CA 90001', '+1 555-987-6543', 'default-avatar.png', '2026-02-26 03:22:47'),
(3, 'bob_wilson', 'bob@example.com', 'user123', '789 Pine Rd, Chicago, IL 60601', '+1 555-456-7890', 'default-avatar.png', '2026-02-26 03:22:47');

-- --------------------------------------------------------

--
-- Structure for view `order_statistics`
--
DROP TABLE IF EXISTS `order_statistics`;

CREATE ALGORITHM=UNDEFINED DEFINER=`root`@`localhost` SQL SECURITY DEFINER VIEW `order_statistics` AS select cast(`orders`.`order_date` as date) AS `order_day`,count(0) AS `total_orders`,sum(`orders`.`total_price`) AS `total_revenue`,avg(`orders`.`total_price`) AS `avg_order_value`,sum((case when (`orders`.`status` = 'pending') then 1 else 0 end)) AS `pending_count`,sum((case when (`orders`.`status` = 'processing') then 1 else 0 end)) AS `processing_count`,sum((case when (`orders`.`status` = 'dispatched') then 1 else 0 end)) AS `dispatched_count`,sum((case when (`orders`.`status` = 'delivered') then 1 else 0 end)) AS `delivered_count`,sum((case when (`orders`.`status` = 'cancelled') then 1 else 0 end)) AS `cancelled_count` from `orders` group by cast(`orders`.`order_date` as date) order by cast(`orders`.`order_date` as date) desc;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
