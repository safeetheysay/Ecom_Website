-- phpMyAdmin SQL Dump
-- version 3.4.5
-- http://www.phpmyadmin.net
--
-- Host: localhost
-- Generation Time: Jan 20, 2026 at 11:27 AM
-- Server version: 5.5.16
-- PHP Version: 5.3.8

SET SQL_MODE="NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;

--
-- Database: `onlinejewelleryshop`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE IF NOT EXISTS `admin` (
  `Admin_ID` int(11) NOT NULL AUTO_INCREMENT,
  `Fname` varchar(22) NOT NULL,
  `UserName` varchar(22) NOT NULL,
  `Gender` varchar(22) NOT NULL,
  `birth_date` varchar(22) NOT NULL,
  ` City` varchar(22) NOT NULL,
  `Email` varchar(64) NOT NULL,
  `Password` varchar(64) NOT NULL,
  `Address` varchar(64) NOT NULL,
  PRIMARY KEY (`Admin_ID`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=15 ;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`Admin_ID`, `Fname`, `UserName`, `Gender`, `birth_date`, ` City`, `Email`, `Password`, `Address`) VALUES
(14, 'admin', 'admin', 'Male', '', 'Pal', 'admin@gmail.com', 'admin', 'mdv ');

-- --------------------------------------------------------

--
-- Table structure for table `discountrates`
--

CREATE TABLE IF NOT EXISTS `discountrates` (
  `id` int(22) NOT NULL AUTO_INCREMENT,
  `BillingAmout` int(22) NOT NULL,
  `DiscountRatesc` int(22) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=7 ;

--
-- Dumping data for table `discountrates`
--

INSERT INTO `discountrates` (`id`, `BillingAmout`, `DiscountRatesc`) VALUES
(2, 4999, 0),
(3, 5000, 10),
(4, 10000, 15),
(5, 40000, 20),
(6, 100000, 25);

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

CREATE TABLE IF NOT EXISTS `feedback` (
  `id` int(22) NOT NULL AUTO_INCREMENT,
  `Email` varchar(222) NOT NULL,
  `Message` varchar(222) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=4 ;

--
-- Dumping data for table `feedback`
--

INSERT INTO `feedback` (`id`, `Email`, `Message`) VALUES
(1, 'awan@gamil.com', 'that is a good shop'),
(2, 'awan2@gamil.com', 'thats a very good shop '),
(3, 'w@gmail.com', 'good shop');

-- --------------------------------------------------------

--
-- Table structure for table `order`
--

CREATE TABLE IF NOT EXISTS `order` (
  `id` int(22) NOT NULL AUTO_INCREMENT,
  `product_name` varchar(222) NOT NULL,
  `product_qty` varchar(22) NOT NULL,
  `product_price` varchar(22) NOT NULL,
  `product_code` varchar(222) NOT NULL,
  `product_color` varchar(22) NOT NULL,
  `subtotal` int(60) NOT NULL,
  `CusName` varchar(222) NOT NULL,
  `rand2` int(22) NOT NULL,
  `status` varchar(22) NOT NULL DEFAULT 'Pending',
  `Payment` varchar(222) NOT NULL DEFAULT 'PendingPayment',
  `date` varchar(22) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=5 ;

--
-- Dumping data for table `order`
--

INSERT INTO `order` (`id`, `product_name`, `product_qty`, `product_price`, `product_code`, `product_color`, `subtotal`, `CusName`, `rand2`, `status`, `Payment`, `date`) VALUES
(1, 'Gold Plated Ring', '1', '2500.00', 'JS1001', 'Available', 2500, 'naveed@gmail.cm', 14589, 'Dispatched', 'Cash On Delivery', '2026-01-04'),
(2, 'Silver Heart Necklace', '1', '3200.00', 'JS1002', 'Available', 3200, 'naveed@gmail.cm', 14589, 'Dispatched', 'Cash On Delivery', '2026-01-04'),
(3, 'Silver Heart Necklace', '1', '3200.00', 'JS1002', 'Available', 3200, 'ali@gmail.com', 7229, 'Dispatched', 'Cash On Delivery', '2026-01-20'),
(4, 'Diamond Stud Earrings', '1', '8500.00', 'JS1003', 'Available', 8500, 'ali@gmail.com', 7229, 'Dispatched', 'Cash On Delivery', '2026-01-20');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_code` varchar(60) NOT NULL,
  `product_name` varchar(60) NOT NULL,
  `product_desc` tinytext NOT NULL,
  `product_img_name` varchar(60) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `type` varchar(22) NOT NULL,
  `PPrice` int(22) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `product_code` (`product_code`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=11 ;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `product_code`, `product_name`, `product_desc`, `product_img_name`, `price`, `type`, `PPrice`) VALUES
(1, 'JS1001', 'Gold Plated Ring', 'Elegant gold-plated ring with premium finish', 'ring1.jpg', '2500.00', 'rings', 1800),
(2, 'JS1002', 'Silver Heart Necklace', 'Stylish silver necklace with a heart-shaped pendant', 'necklace1.jpg', '3200.00', 'necklaces', 2500),
(4, 'JS1004', 'Gold Bracelet', 'Classic gold bracelet suitable for all occasions', 'bracelet1.jpg', '4500.00', 'bracelets', 3500),
(5, 'JS1005', 'Stone Anklet', 'Beautiful handmade anklet with colorful stones', 'anklet1.jpg', '1200.00', 'anklets', 800),
(6, 'JS1006', 'Ruby Pendant', 'Premium ruby stone pendant with fine detailing', 'pendant1.jpg', '6000.00', 'pendants', 5000),
(7, 'JS1007', 'Men''s Wrist Watch', 'Stylish men’s analog wristwatch with steel body', 'watch1.jpg', '5500.00', 'watches', 4500),
(8, 'JS1008', 'Bridal Jewellery Set', 'Full bridal set including necklace, earrings, and tikka', 'bridal1.jpg', '16500.00', 'jewellery-sets', 14000),
(9, 'JS1009', 'Kids Jewellery Set', 'Cute multicolor jewellery set for kids', 'kids1.jpg', '950.00', 'kids-jewellery', 700),
(10, 'JS1010', 'Gold Nose Pin', 'Small and elegant gold nose pin', 'nosepin1.jpg', '699.00', 'accessories', 400);

-- --------------------------------------------------------

--
-- Table structure for table `purchase`
--

CREATE TABLE IF NOT EXISTS `purchase` (
  `id` int(22) NOT NULL AUTO_INCREMENT,
  `product_name` varchar(99) NOT NULL,
  `product_desc` varchar(66) NOT NULL,
  `Quantity` varchar(66) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=3 ;

--
-- Dumping data for table `purchase`
--

INSERT INTO `purchase` (`id`, `product_name`, `product_desc`, `Quantity`) VALUES
(1, 'Gold Plated Ring', 'NA', '33'),
(2, 'Silver Heart Necklace', 'NA', '5');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `UserName` varchar(99) NOT NULL,
  `Email` varchar(222) NOT NULL,
  `Password` varchar(64) NOT NULL,
  `Address` varchar(64) NOT NULL,
  `phoneno` int(22) NOT NULL,
  `status` varchar(222) NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB  DEFAULT CHARSET=latin1 AUTO_INCREMENT=5 ;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `UserName`, `Email`, `Password`, `Address`, `phoneno`, `status`) VALUES
(1, 'ali', 'ali@gmail.com', 'ali', 'ABCD gali mohala dokan Ghazi Colony', 0, 'Approved'),
(3, 'w3', 'w@gmail.com', 'w', 'Karachi abcd street number 3', 0, 'Approved'),
(4, 'naveed', 'naveed@gmail.cm', 'naveed', 'ABCD gali mohala dokan Ghazi Colony', 0, 'Approved');

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
