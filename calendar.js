/*
  Sede Seek: traditional Catholic calendar.

  Works out every day of any year from the rules, for two sets of rubrics:
    1955      the calendar as simplified by Pius XII (decree of 23 March 1955, in force from 1 January 1956,
              with the restored Holy Week and St. Joseph the Worker)
    pre-1955  the calendar as it stood just before that decree (St. Pius X's rubrics, with feasts added through 1954-55)

  To add the calendar to a page, put this where it should appear:
      <div id="calendar"></div><script src="calendar.js"></script>
  with an empty <section id="cal" hidden></section> for the full calendar page, reached at #cal.

  Sources for the rules are listed in SOURCES near the bottom, and shown on the page.
  The opening words of each Mass were checked against the texts of the Divinum Officium project (MIT licence,
  copyright Divinum Officium, https://github.com/DivinumOfficium/divinum-officium).
*/
(function (root) {
"use strict";

// ---------- The fixed feasts of the universal calendar ----------
// date | feast | rank | colour | also commemorated | dignity | which Mass | the feast's own Gospel is "strictly proper"
// Ranks: 1, 2 = double of the 1st or 2nd class; M = greater double; D = double; S = semidouble; s = simple.
// Dignity: L = feast of Our Lord; number = 5 Our Lord, 4 Our Lady, 3 Angels and St. John the Baptist, 2 St. Joseph, 1 Apostles; x = secondary feast.
// "=" before a commemoration means it always goes with the feast (St. Peter with St. Paul).
// Mass: a code from COMMONS, or the opening words (Introit) of the feast's own Mass.
var FEASTS = [
"0101|Circumcision of Our Lord (Octave Day of Christmas)|2|W||L5|Puer natus est nobis",
"0111||||St. Hyginus, Pope and Martyr",
"0105||||St. Telesphorus, Pope and Martyr",
"0114|St. Hilary, Bishop, Confessor and Doctor|D|W|St. Felix, Priest and Martyr||C4a",
"0115|St. Paul the First Hermit, Confessor|D|W|St. Maurus, Abbot||Justus ut palma",
"0116|St. Marcellus I, Pope and Martyr|S|R|||C2b",
"0117|St. Anthony, Abbot|D|W|||C5b",
"0118|St. Peter's Chair at Rome|M|W|=St. Paul, Apostle;St. Prisca, Virgin and Martyr|1|Statuit ei Dominus|1",
"0119|Sts. Marius, Martha, Audifax and Abachum, Martyrs|s|R|St. Canute, King and Martyr||Justi epulentur et exsultent",
"0120|Sts. Fabian, Pope, and Sebastian, Martyrs|D|R|||C3",
"0121|St. Agnes, Virgin and Martyr|D|R|||Me exspectaverunt peccatores",
"0122|Sts. Vincent and Anastasius, Martyrs|S|R|||C3",
"0123|St. Raymond of Penyafort, Confessor|S|W|St. Emerentiana, Virgin and Martyr||C5",
"0124|St. Timothy, Bishop and Martyr|D|R|||C2",
"0125|Conversion of St. Paul, Apostle|M|W|=St. Peter, Apostle|1|Scio, cui credidi",
"0126|St. Polycarp, Bishop and Martyr|D|R|||Sacerdotes Dei, benedicite",
"0127|St. John Chrysostom, Bishop, Confessor and Doctor|D|W|||In medio Ecclesiae",
"0128|St. Peter Nolasco, Confessor|D|W|St. Agnes (second feast)||C5-1",
"0129|St. Francis de Sales, Bishop, Confessor and Doctor|D|W|||C4a",
"0130|St. Martina, Virgin and Martyr|S|R|||C6",
"0131|St. John Bosco, Confessor|D|W|||Dedit illi Deus|1",
"0201|St. Ignatius, Bishop and Martyr|D|R|||Mihi autem absit|1",
"0202|Purification of the Blessed Virgin Mary (Candlemas)|2|W||4|Suscepimus, Deus, misericordiam|1",
"0203|St. Blaise, Bishop and Martyr|s|R|||C2-1",
"0204|St. Andrew Corsini, Bishop and Confessor|D|W|||C4",
"0205|St. Agatha, Virgin and Martyr|D|R|||Gaudeamus omnes in Domino",
"0206|St. Titus, Bishop and Confessor|D|W|St. Dorothy, Virgin and Martyr||C4",
"0207|St. Romuald, Abbot|D|W|||C5b",
"0208|St. John of Matha, Confessor|D|W|||C5",
"0209|St. Cyril of Alexandria, Bishop, Confessor and Doctor|D|W|St. Apollonia, Virgin and Martyr||C4a",
"0210|St. Scholastica, Virgin|D|W|||C6a",
"0211|Apparition of Our Lady at Lourdes|M|W||4|Vidi civitatem sanctam|1",
"0212|Seven Holy Founders of the Servites, Confessors|D|W|||Justi decantaverunt, Domine, nomen",
"0214|St. Valentine, Priest and Martyr|s|R|||C2a",
"0215|Sts. Faustinus and Jovita, Martyrs|s|R|||C3a-1",
"0218|St. Simeon, Bishop and Martyr|s|R|||C2",
"0222|St. Peter's Chair at Antioch|M|W|=St. Paul, Apostle|1|Statuit ei Dominus|1",
"0223|St. Peter Damian, Bishop, Confessor and Doctor|D|W|||C4a",
"0224|St. Matthias, Apostle|2|R||1|Mihi autem nimis|1",
"0227|St. Gabriel of Our Lady of Sorrows, Confessor|D|W|||Oculus Dei respexit|1",
"0304|St. Casimir, Confessor|S|W|St. Lucius I, Pope and Martyr||C5",
"0306|Sts. Perpetua and Felicity, Martyrs|D|R|||C7b",
"0307|St. Thomas Aquinas, Confessor and Doctor|D|W|||C5a",
"0308|St. John of God, Confessor|D|W|||C5",
"0309|St. Frances of Rome, Widow|D|W|||C7a",
"0310|Forty Holy Martyrs|S|R|||Clamaverunt justi, et Dominus",
"0312|St. Gregory the Great, Pope, Confessor and Doctor|D|W|||C4b",
"0317|St. Patrick, Bishop and Confessor|D|W|||C4",
"0318|St. Cyril of Jerusalem, Bishop, Confessor and Doctor|D|W|||C4a",
"0319|St. Joseph, Spouse of the Blessed Virgin Mary|1|W||2|Justus ut palma|1",
"0321|St. Benedict, Abbot|M|W|||C5b",
"0324|St. Gabriel the Archangel|M|W||3|Benedicite Dominum, omnes Angeli|1",
"0325|Annunciation of the Blessed Virgin Mary|1|W||4|Vultum tuum deprecabuntur",
"0327|St. John Damascene, Confessor and Doctor|D|W|||Tenuisti manum dexteram",
"0328|St. John Capistran, Confessor|S|W|||Ego autem in Domino",
"0402|St. Francis of Paula, Confessor|D|W|||C5-1",
"0404|St. Isidore, Bishop, Confessor and Doctor|D|W|||C4a",
"0405|St. Vincent Ferrer, Confessor|D|W|||C5",
"0411|St. Leo I, Pope, Confessor and Doctor|D|W|||C4b",
"0413|St. Hermenegild, Martyr|S|R|||C2a",
"0414|St. Justin, Martyr|D|R|Sts. Tiburtius, Valerian and Maximus, Martyrs||Narraverunt mihi iniqui",
"0417|St. Anicetus, Pope and Martyr|s|R|||C2b",
"0421|St. Anselm, Bishop, Confessor and Doctor|D|W|||C4a",
"0422|Sts. Soter and Caius, Popes and Martyrs|S|R|||C3b",
"0423|St. George, Martyr|S|R|||C2a",
"0424|St. Fidelis of Sigmaringen, Martyr|D|R|||C2a",
"0425|St. Mark, Evangelist|2|R||1|Protexisti me, Deus",
"0426|Sts. Cletus and Marcellinus, Popes and Martyrs|S|R|||C3b",
"0427|St. Peter Canisius, Confessor and Doctor|D|W|||C5a",
"0428|St. Paul of the Cross, Confessor|D|W|St. Vitalis, Martyr||Christo confixus sum Cruci",
"0429|St. Peter of Verona, Martyr|D|R|||C2a-1",
"0430|St. Catherine of Siena, Virgin|D|W|||C6a",
"0501|Sts. Philip and James, Apostles|2|R||1|Clamaverunt ad te|1",
"0502|St. Athanasius, Bishop, Confessor and Doctor|D|W|||In medio Ecclesiae",
"0503|Finding of the Holy Cross|2|R|Sts. Alexander I, Pope, Eventius and Theodulus, Martyrs, and Juvenal, Bishop and Confessor|L5x|Nos autem gloriari|1",
"0504|St. Monica, Widow|D|W|||C7a",
"0505|St. Pius V, Pope and Confessor|D|W|||C4b",
"0506|St. John before the Latin Gate|M|R||1|Protexisti me, Deus",
"0507|St. Stanislaus, Bishop and Martyr|D|R|||C2-1",
"0508|Apparition of St. Michael the Archangel|M|W||3|Benedicite Dominum, omnes Angeli|1",
"0509|St. Gregory Nazianzen, Bishop, Confessor and Doctor|D|W|||C4a",
"0510|St. Antoninus, Bishop and Confessor|D|W|Sts. Gordian and Epimachus, Martyrs||C4",
"0512|Sts. Nereus, Achilleus, Domitilla and Pancras, Martyrs|S|R|||Ecce, oculi Domini",
"0513|St. Robert Bellarmine, Bishop, Confessor and Doctor|D|W|||C4a",
"0514|St. Boniface, Martyr|s|R|||C2a",
"0515|St. John Baptist de la Salle, Confessor|D|W|||Os justi meditabitur",
"0516|St. Ubald, Bishop and Confessor|S|W|||C4",
"0517|St. Paschal Baylon, Confessor|D|W|||C5",
"0518|St. Venantius, Martyr|D|R|||C2a",
"0519|St. Peter Celestine, Pope and Confessor|D|W|St. Pudentiana, Virgin||C4b",
"0520|St. Bernardine of Siena, Confessor|S|W|||Os justi meditabitur",
"0525|St. Gregory VII, Pope and Confessor|D|W|St. Urban I, Pope and Martyr||Si diligis me, Simon",
"0526|St. Philip Neri, Confessor|D|W|St. Eleutherius, Pope and Martyr||Caritas Dei diffusa",
"0527|St. Bede the Venerable, Confessor and Doctor|D|W|St. John I, Pope and Martyr||In medio Ecclesiae",
"0528|St. Augustine of Canterbury, Bishop and Confessor|D|W|||Sacerdotes tui, Domine, induant",
"0529|St. Mary Magdalen de' Pazzi, Virgin|S|W|||C6a",
"0530|St. Felix I, Pope and Martyr|s|R|||C2b",
"0531|Queenship of the Blessed Virgin Mary|2|W|St. Petronilla, Virgin|4|Gaudeamus omnes in Domino|1",
"0601|St. Angela Merici, Virgin|D|W|||C6a",
"0602|Sts. Marcellinus, Peter and Erasmus, Martyrs|s|R|||Clamaverunt justi, et Dominus",
"0604|St. Francis Caracciolo, Confessor|D|W|||Factum est cor",
"0605|St. Boniface, Bishop and Martyr|D|R|||Exsultabo in Jerusalem",
"0606|St. Norbert, Bishop and Confessor|D|W|||C4",
"0609|Sts. Primus and Felician, Martyrs|s|R|||Sapientiam Sanctorum narrent",
"0610|St. Margaret, Queen and Widow|S|W|||C7a",
"0611|St. Barnabas, Apostle|M|R||1|Mihi autem nimis",
"0612|St. John of San Facundo, Confessor|D|W|Sts. Basilides, Cyrinus, Nabor and Nazarius, Martyrs||C5",
"0613|St. Anthony of Padua, Confessor and Doctor|D|W|||C5a",
"0614|St. Basil the Great, Bishop, Confessor and Doctor|D|W|||In medio Ecclesiae",
"0615|Sts. Vitus, Modestus and Crescentia, Martyrs|s|R|||Multae tribulationes justorum",
"0618|St. Ephrem the Syrian, Deacon, Confessor and Doctor|D|W|Sts. Mark and Marcellian, Martyrs||C5a",
"0619|St. Juliana Falconieri, Virgin|D|W|Sts. Gervase and Protase, Martyrs||C6a",
"0620|St. Silverius, Pope and Martyr|s|R|||C2b",
"0621|St. Aloysius Gonzaga, Confessor|D|W|||Minuisti eum paulo",
"0622|St. Paulinus, Bishop and Confessor|D|W|||Sacerdotes tui, Domine, induant",
"0624|Nativity of St. John the Baptist|1|W||3|De ventre matris|1",
"0625|St. William, Abbot|D|W|||C5b",
"0626|Sts. John and Paul, Martyrs|D|R|||Multae tribulationes justorum",
"0628|St. Irenaeus, Bishop and Martyr|D|R|||Lex veritatis fuit|1",
"0629|Sts. Peter and Paul, Apostles|1|R||1|Nunc scio vere",
"0630|Commemoration of St. Paul, Apostle|M|R|=St. Peter, Apostle|1|Scio, cui credidi",
"0701|Most Precious Blood of Our Lord Jesus Christ|1|R||L5x|Redemisti nos, Domine, in sanguine|1",
"0702|Visitation of the Blessed Virgin Mary|2|W|Sts. Processus and Martinian, Martyrs|4|C11",
"0703|St. Leo II, Pope and Confessor|S|W|||C4b",
"0705|St. Anthony Mary Zaccaria, Confessor|D|W|||Sermo meus et praedicatio|1",
"0707|Sts. Cyril and Methodius, Bishops and Confessors|D|W|||C4-1",
"0708|St. Elizabeth, Queen of Portugal, Widow|S|W|||C7a",
"0710|Seven Holy Brothers, Martyrs, and Sts. Rufina and Secunda, Virgins and Martyrs|S|R|||Laudate, pueri, Dominum, laudate|1",
"0711|St. Pius I, Pope and Martyr|s|R|||C2b",
"0712|St. John Gualbert, Abbot|D|W|Sts. Nabor and Felix, Martyrs||C5|1",
"0713|St. Anacletus, Pope and Martyr|S|R|||C2b",
"0714|St. Bonaventure, Bishop, Confessor and Doctor|D|W|||C4a",
"0715|St. Henry, Emperor and Confessor|S|W|||C5",
"0716|Our Lady of Mount Carmel|M|W||4|Gaudeamus omnes in Domino",
"0717|St. Alexius, Confessor|S|W|||C5",
"0718|St. Camillus de Lellis, Confessor|D|W|St. Symphorosa and her Seven Sons, Martyrs||Majorem hac dilectionem",
"0719|St. Vincent de Paul, Confessor|D|W|||C5-1",
"0720|St. Jerome Emiliani, Confessor|D|W|St. Margaret, Virgin and Martyr||Effusum est in terra|1",
"0721|St. Praxedes, Virgin|s|W|||Loquebar de testimoniis",
"0722|St. Mary Magdalen, Penitent|D|W|||Me exspectaverunt peccatores|1",
"0723|St. Apollinaris, Bishop and Martyr|D|R|St. Liborius, Bishop and Confessor||Sacerdotes Dei, benedicite|1",
"0724||||St. Christina, Virgin and Martyr",
"0725|St. James the Greater, Apostle|2|R|St. Christopher, Martyr|1|Mihi autem nimis|1",
"0726|St. Anne, Mother of the Blessed Virgin Mary|2|W|||Gaudeamus omnes in Domino",
"0727|St. Pantaleon, Martyr|s|R|||C2a-1",
"0728|Sts. Nazarius and Celsus, Victor I and Innocent I|S|R|||C3",
"0729|St. Martha, Virgin|S|W|Sts. Felix, Simplicius, Faustinus and Beatrice, Martyrs||Dilexisti justitiam, et odisti|1",
"0730|Sts. Abdon and Sennen, Martyrs|s|R|||C3",
"0731|St. Ignatius of Loyola, Confessor|M|W|||In nomine Jesu",
"0801|St. Peter in Chains|M|W|=St. Paul, Apostle;Holy Machabees, Martyrs|1|Nunc scio vere|1",
"0802|St. Alphonsus Liguori, Bishop, Confessor and Doctor|D|W|St. Stephen I, Pope and Martyr||Spiritus Domini super",
"0803|Finding of the Body of St. Stephen, First Martyr|S|R|||Sederunt principes, et adversum",
"0804|St. Dominic, Confessor|M|W|||Os justi meditabitur",
"0805|Dedication of Our Lady of the Snows|M|W||4|C11",
"0806|Transfiguration of Our Lord|2|W|Sts. Sixtus II, Pope, Felicissimus and Agapitus, Martyrs|L5|Illuxerunt coruscationes tuae|1",
"0807|St. Cajetan, Confessor|D|W|St. Donatus, Bishop and Martyr||Os justi meditabitur",
"0808|Sts. Cyriacus, Largus and Smaragdus, Martyrs|S|R|||Timete Dominum, omnes sancti|1",
"0809|St. John Mary Vianney, Confessor|D|W|St. Romanus, Martyr||C5",
"0810|St. Lawrence, Martyr|2|R|||Confessio et pulchritudo",
"0811|Sts. Tiburtius and Susanna, Martyrs|s|R|||C3a-1",
"0812|St. Clare, Virgin|D|W|||C6a",
"0813|Sts. Hippolytus and Cassian, Martyrs|s|R|||C3a-1",
"0814||||St. Eusebius, Confessor",
"0815|Assumption of the Blessed Virgin Mary|1|W||4|Signum magnum apparuit|1",
"0816|St. Joachim, Father of the Blessed Virgin Mary, Confessor|2|W|||Dispersit, dedit pauperibus",
"0817|St. Hyacinth, Confessor|D|W|||C5",
"0818|St. Agapitus, Martyr|s|R|||C2a-1",
"0819|St. John Eudes, Confessor|D|W|||C5",
"0820|St. Bernard, Abbot and Doctor|D|W|||C5a",
"0821|St. Jane Frances de Chantal, Widow|D|W|||C7a",
"0822|Immaculate Heart of the Blessed Virgin Mary|2|W|Sts. Timothy, Hippolytus and Symphorian, Martyrs|4x|Adeamus cum fiducia",
"0823|St. Philip Benizi, Confessor|D|W|||C5-1",
"0824|St. Bartholomew, Apostle|2|R||1|Mihi autem nimis|1",
"0825|St. Louis, King and Confessor|S|W|||Os justi meditabitur",
"0826|St. Zephyrinus, Pope and Martyr|s|R|||C2b",
"0827|St. Joseph Calasanctius, Confessor|D|W|||Venite, filii, audite|1",
"0828|St. Augustine, Bishop, Confessor and Doctor|D|W|St. Hermes, Martyr||In medio Ecclesiae",
"0829|Beheading of St. John the Baptist|M|R|St. Sabina, Martyr|3|Loquebar de testimoniis|1",
"0830|St. Rose of Lima, Virgin|D|W|Sts. Felix and Adauctus, Martyrs||C6a",
"0831|St. Raymond Nonnatus, Confessor|D|W|||C5",
"0901|St. Giles, Abbot|s|W|Twelve Holy Brothers, Martyrs||C5",
"0902|St. Stephen, King of Hungary, Confessor|S|W|||C5",
"0903|St. Pius X, Pope and Confessor|D|W|||Extuli electum de populo|1",
"0905|St. Lawrence Justinian, Bishop and Confessor|S|W|||Statuit ei Dominus",
"0908|Nativity of the Blessed Virgin Mary|2|W|St. Hadrian, Martyr|4|Salve, sancta parens|1",
"0909|St. Gorgonius, Martyr|s|R|||C2a-1",
"0910|St. Nicholas of Tolentino, Confessor|D|W|||C5-1",
"0911|Sts. Protus and Hyacinth, Martyrs|s|R|||C3a-1",
"0912|Most Holy Name of Mary|M|W||4|Vultum tuum deprecabuntur|1",
"0914|Exaltation of the Holy Cross|M|R||L5x|Nos autem gloriari|1",
"0915|Seven Sorrows of the Blessed Virgin Mary|2|W|St. Nicomedes, Martyr|4x|Stabant juxta Crucem|1",
"0916|Sts. Cornelius, Pope, and Cyprian, Bishop, Martyrs|S|R|Sts. Euphemia, Lucy and Geminianus, Martyrs||C3",
"0917|Stigmata of St. Francis of Assisi|D|W|||Mihi autem absit",
"0918|St. Joseph of Cupertino, Confessor|D|W|||Dilectio Dei honorabilis",
"0919|St. Januarius and Companions, Martyrs|D|R|||C3a-1",
"0920|St. Eustace and Companions, Martyrs|D|R|||C3a",
"0921|St. Matthew, Apostle and Evangelist|2|R||1|Os justi meditabitur|1",
"0922|St. Thomas of Villanova, Bishop and Confessor|D|W|St. Maurice and Companions, Martyrs||C4",
"0923|St. Linus, Pope and Martyr|S|R|St. Thecla, Virgin and Martyr||C2b",
"0924|Our Lady of Ransom|M|W||4|C11",
"0926|Sts. Cyprian and Justina, Martyrs|s|R|||C3a-1",
"0927|Sts. Cosmas and Damian, Martyrs|S|R|||C3a",
"0928|St. Wenceslaus, Duke and Martyr|S|R|||C2a",
"0929|Dedication of St. Michael the Archangel (Michaelmas)|1|W||3|Benedicite Dominum, omnes Angeli|1",
"0930|St. Jerome, Priest, Confessor and Doctor|D|W|||C5a",
"1001|St. Remigius, Bishop and Confessor|s|W|||C4",
"1002|Holy Guardian Angels|M|W||3|Benedicite Dominum, omnes Angeli|1",
"1003|St. Therese of the Child Jesus, Virgin|D|W|||Veni de Libano|1",
"1004|St. Francis of Assisi, Confessor|M|W|||Mihi autem absit",
"1005|St. Placid and Companions, Martyrs|s|R|||C3a-1",
"1006|St. Bruno, Confessor|D|W|||C5",
"1007|Most Holy Rosary of the Blessed Virgin Mary|2|W|St. Mark, Pope and Confessor;Sts. Sergius, Bacchus, Marcellus and Apuleius, Martyrs|4x|Gaudeamus omnes in Domino|1",
"1008|St. Bridget, Widow|D|W|||C7a",
"1009|St. John Leonardi, Confessor|D|W|Sts. Dionysius, Rusticus and Eleutherius, Martyrs||In sermonibus Domini",
"1010|St. Francis Borgia, Confessor|S|W|||C5b",
"1011|Maternity of the Blessed Virgin Mary|2|W||4x|Ecce Virgo concipiet|1",
"1013|St. Edward, King and Confessor|S|W|||C5",
"1014|St. Callistus I, Pope and Martyr|D|R|||C2b",
"1015|St. Teresa of Avila, Virgin|D|W|||C6a",
"1016|St. Hedwig, Widow|S|W|||C7a",
"1017|St. Margaret Mary Alacoque, Virgin|D|W|||Sub umbra illius",
"1018|St. Luke, Evangelist|2|R||1|Mihi autem nimis",
"1019|St. Peter of Alcantara, Confessor|D|W|||Justus ut palma",
"1020|St. John Cantius, Confessor|D|W|||Miseratio hominis circa",
"1021|St. Hilarion, Abbot|s|W|St. Ursula and Companions, Virgins and Martyrs||C5b",
"1024|St. Raphael the Archangel|M|W||3|Benedicite Dominum, omnes Angeli|1",
"1025|Sts. Chrysanthus and Daria, Martyrs|s|R|||C3|1",
"1026|St. Evaristus, Pope and Martyr|s|R|||C2b",
"1028|Sts. Simon and Jude, Apostles|2|R||1|Mihi autem nimis|1",
"1101|All Saints|1|W|||Gaudeamus omnes in Domino|1",
"1104|St. Charles Borromeo, Bishop and Confessor|D|W|Sts. Vitalis and Agricola, Martyrs||Statuit ei Dominus",
"1108|Four Holy Crowned Martyrs|s|R|||C3",
"1109|Dedication of the Archbasilica of Our Savior (St. John Lateran)|2|W|St. Theodore, Martyr|L5|C8",
"1110|St. Andrew Avellino, Confessor|D|W|Sts. Tryphon, Respicius and Nympha, Martyrs||C5",
"1111|St. Martin of Tours, Bishop and Confessor|D|W|St. Mennas, Martyr||Statuit ei Dominus|1",
"1112|St. Martin I, Pope and Martyr|S|R|||C2b",
"1113|St. Didacus, Confessor|S|W|||C5-1",
"1114|St. Josaphat, Bishop and Martyr|D|R|||Gaudeamus omnes in Domino",
"1115|St. Albert the Great, Bishop, Confessor and Doctor|D|W|||C4a",
"1116|St. Gertrude, Virgin|D|W|||C6a",
"1117|St. Gregory Thaumaturgus, Bishop and Confessor|S|W|||C4",
"1118|Dedication of the Basilicas of Sts. Peter and Paul|M|W||L5|C8",
"1119|St. Elizabeth of Hungary, Widow|D|W|St. Pontianus, Pope and Martyr||C7a",
"1120|St. Felix of Valois, Confessor|D|W|||C5-1",
"1121|Presentation of the Blessed Virgin Mary|M|W||4|C11",
"1122|St. Cecilia, Virgin and Martyr|D|R|||C6",
"1123|St. Clement I, Pope and Martyr|D|R|St. Felicitas, Martyr||Dicit Dominus: Sermones",
"1124|St. John of the Cross, Confessor and Doctor|D|W|St. Chrysogonus, Martyr||C5a",
"1125|St. Catherine of Alexandria, Virgin and Martyr|D|R|||C6",
"1126|St. Sylvester, Abbot|D|W|St. Peter of Alexandria, Bishop and Martyr||C5b",
"1129||||St. Saturninus, Martyr",
"1130|St. Andrew, Apostle|2|R||1|Mihi autem nimis|1",
"1202|St. Bibiana, Virgin and Martyr|S|R|||C6-1",
"1203|St. Francis Xavier, Confessor|M|W|||Loquebar de testimoniis",
"1204|St. Peter Chrysologus, Bishop, Confessor and Doctor|D|W|St. Barbara, Virgin and Martyr||In medio Ecclesiae",
"1205|St. Sabbas, Abbot|s|W|||C5b",
"1206|St. Nicholas, Bishop and Confessor|D|W|||Statuit ei Dominus",
"1207|St. Ambrose, Bishop, Confessor and Doctor|D|W|||In medio Ecclesiae",
"1208|Immaculate Conception of the Blessed Virgin Mary|1|W||4|Gaudens gaudebo in Domino|1",
"1210|St. Melchiades, Pope and Martyr|s|R|||C2b",
"1211|St. Damasus I, Pope and Confessor|S|W|||C4b",
"1213|St. Lucy, Virgin and Martyr|D|R|||Dilexisti justitiam, et odisti",
"1216|St. Eusebius, Bishop and Martyr|S|R|||C2-1",
"1221|St. Thomas, Apostle|2|R||1|Mihi autem nimis|1",
"1226|St. Stephen, First Martyr|2|R|||Sederunt principes, et adversum",
"1227|St. John, Apostle and Evangelist|2|W||1|In medio Ecclesiae|1",
"1228|Holy Innocents, Martyrs|2|V|||Ex ore infantium|1",
"1229|St. Thomas of Canterbury, Bishop and Martyr|D|R|||Gaudeamus omnes in Domino",
"1231|St. Sylvester I, Pope and Confessor|D|W|||C4b"
];

// Masses shared by many saints: [how missals name it, opening words, opening words in Eastertide]
var COMMONS = {
  "C1":   ["Common of Apostles", "Mihi autem nimis", "Protexisti me"],
  "C1v":  ["Common of Vigils of Apostles", "Ego autem"],
  "C2":   ["Common of a Martyr Bishop", "Statuit ei Dominus", "Protexisti me"],
  "C2-1": ["Common of a Martyr Bishop", "Sacerdotes Dei", "Protexisti me"],
  "C2a":  ["Common of a Martyr not a Bishop", "In virtute tua", "Protexisti me"],
  "C2a-1":["Common of a Martyr not a Bishop", "Laetabitur justus", "Protexisti me"],
  "C2b":  ["Common of Popes", "Si diligis me"],
  "C3":   ["Common of Several Martyrs", "Intret in conspectu", "Sancti tui"],
  "C3a":  ["Common of Several Martyrs", "Sapientiam Sanctorum", "Sancti tui"],
  "C3a-1":["Common of Several Martyrs", "Salus autem justorum", "Sancti tui"],
  "C3b":  ["Common of Popes", "Si diligis me"],
  "C4":   ["Common of a Confessor Bishop", "Statuit ei Dominus"],
  "C4-1": ["Common of a Confessor Bishop", "Sacerdotes tui"],
  "C4a":  ["Common of Doctors", "In medio Ecclesiae"],
  "C4b":  ["Common of Popes", "Si diligis me"],
  "C5":   ["Common of a Confessor not a Bishop", "Os justi"],
  "C5-1": ["Common of a Confessor not a Bishop", "Justus ut palma"],
  "C5a":  ["Common of Doctors", "In medio Ecclesiae"],
  "C5b":  ["Common of Abbots", "Os justi"],
  "C6":   ["Common of a Virgin Martyr", "Loquebar"],
  "C6-1": ["Common of a Virgin Martyr", "Me exspectaverunt"],
  "C6a":  ["Common of Virgins", "Dilexisti justitiam"],
  "C6a-1":["Common of Virgins", "Vultum tuum"],
  "C7":   ["Common of a Holy Woman Martyr", "Me exspectaverunt"],
  "C7b":  ["Common of a Holy Woman Martyr", "Me exspectaverunt"],
  "C7a":  ["Common of Holy Women", "Cognovi, Domine"],
  "C8":   ["Common of the Dedication of a Church", "Terribilis est"],
  "C11":  ["Common of the Blessed Virgin", "Salve, sancta Parens"]
};

// Opening words (Introits) of the Masses of the season. Keys: Adv1-0 = 1st Sunday of Advent, Quad2-3 = Wednesday of the
// 2nd week of Lent, Epi = after Epiphany, Quadp = Septuagesima to Quinquagesima, Pasc = after Easter, Pent = after Pentecost.
var INTROITS = {
  "Adv1-0": "Ad te levavi", "Adv2-0": "Populus Sion, ecce, Dominus", "Adv3-0": "Gaudete in Domino", "Adv3-3": "Rorate, coeli, desuper",
  "Adv3-5": "Prope es tu", "Adv3-6": "Veni, et ostende", "Adv4-0": "Rorate, coeli, desuper", "Epi1-0": "Exsultet gaudio pater",
  "Epi1-0a": "In excelso throno", "Epi2-0": "Omnis terra adoret", "Epi3-0": "Adorate Deum, omnes Angeli", "Epi4-0": "Adorate Deum, omnes Angeli",
  "Epi5-0": "Adorate Deum, omnes Angeli", "Epi6-0": "Adorate Deum, omnes Angeli", "Nat1-0": "Dum medium silentium", "Pasc0-0": "Resurrexi, et adhuc",
  "Pasc0-1": "Introduxit vos Dominus", "Pasc0-2": "Aqua sapientiae potavit", "Pasc0-3": "Venite, benedicti Patris", "Pasc0-4": "Victricem manum tuam",
  "Pasc0-5": "Eduxit eos Dominus", "Pasc0-6": "Eduxit Dominus populum", "Pasc1-0": "Quasi modo geniti", "Pasc2-0": "Misericordia Domini plena",
  "Pasc2-3": "Adjutor et protector", "Pasc3-0": "Jubilate Deo, omnis", "Pasc4-0": "Cantate Domino canticum",
  "Pasc5-0": "Vocem jucunditatis annuntiate", "Pasc5-1": "Exaudivit de templo", "Pasc5-3": "Vocem jucunditatis annuntiate",
  "Pasc5-4": "Viri Galilaei, quid admiramini", "Pasc5-5": "Viri Galilaei, quid admiramini", "Pasc5-6": "Viri Galilaei, quid admiramini",
  "Pasc6-0": "Exaudi, Domine, vocem", "Pasc6-1": "Viri Galilaei, quid admiramini", "Pasc6-2": "Viri Galilaei, quid admiramini",
  "Pasc6-3": "Viri Galilaei, quid admiramini", "Pasc6-4": "Viri Galilaei, quid admiramini", "Pasc6-6": "Cum sanctificatus fuero",
  "Pasc7-0": "Spiritus Domini replevit", "Pasc7-1": "Cibavit eos ex adipe", "Pasc7-2": "Accipite jucunditatem gloriae",
  "Pasc7-3": "Deus, dum egredereris", "Pasc7-4": "Spiritus Domini replevit", "Pasc7-5": "Repleatur os meum", "Pasc7-6": "Caritas Dei diffusa",
  "Pent01-0": "Benedicta sit sancta", "Pent01-0a": "Domine, in tua misericordia", "Pent02-0": "Factus est Dominus",
  "Pent03-0": "Respice in me et miserere", "Pent04-0": "Dominus illuminatio mea", "Pent05-0": "Exaudi, Domine, vocem",
  "Pent06-0": "Dominus fortitudo plebis", "Pent07-0": "Omnes gentes, plaudite", "Pent08-0": "Suscepimus, Deus, misericordiam",
  "Pent09-0": "Ecce, Deus adjuvat", "Pent10-0": "Dum clamarem ad Dominum, exaudivit", "Pent11-0": "Deus in loco", "Pent12-0": "Deus, in adjutorium",
  "Pent13-0": "Respice, Domine, in testamentum", "Pent14-0": "Protector noster, aspice", "Pent15-0": "Inclina, Domine, aurem",
  "Pent16-0": "Miserere mihi, Domine, quoniam", "Pent17-0": "Justus es, Domine, et rectum", "Pent18-0": "Da pacem, Domine, sustinentibus",
  "Pent19-0": "Salus populi ego sum, dicit", "Pent20-0": "Omnia, quae fecisti", "Pent21-0": "In voluntate tua, Domine, universa",
  "Pent22-0": "Si iniquitates observaveris", "Pent23-0": "Dicit Dominus: Ego cogito", "Pent24-0": "Dicit Dominus: Ego cogito",
  "Quad1-0": "Invocabit me, et ego exaudiam", "Quad1-1": "Sicut oculi servorum", "Quad1-2": "Domine, refugium factus",
  "Quad1-3": "Reminiscere miserationum tuarum", "Quad1-4": "Confessio et pulchritudo", "Quad1-5": "De necessitatibus meis",
  "Quad1-6": "Intret oratio mea", "Quad2-0": "Reminiscere miserationum tuarum", "Quad2-1": "Redime me, Domine, et miserere",
  "Quad2-2": "Tibi dixit cor", "Quad2-3": "Ne derelinquas me, Domine, Deus", "Quad2-4": "Deus, in adjutorium", "Quad2-5": "Ego autem cum justitia",
  "Quad2-6": "Lex Domini irreprehensibilis", "Quad3-0": "Oculi mei semper", "Quad3-1": "In Deo laudabo", "Quad3-2": "Ego clamavi, quoniam",
  "Quad3-3": "Ego autem in Domino", "Quad3-4": "Salus populi ego sum, dicit", "Quad3-5": "Fac mecum, Domine, signum", "Quad3-6": "Verba mea auribus",
  "Quad4-0": "Laetare, Jerusalem: et conventum", "Quad4-1": "Deus, in nomine", "Quad4-2": "Exaudi, Deus, orationem",
  "Quad4-3": "Cum sanctificatus fuero", "Quad4-4": "Laetetur cor quaerentium", "Quad4-5": "Meditatio cordis mei",
  "Quad4-6": "Sitientes, venite ad aquas", "Quad5-0": "Judica me, Deus", "Quad5-1": "Miserere mihi, Domine, quoniam",
  "Quad5-2": "Exspecta Dominum, viriliter", "Quad5-3": "Liberator meus de gentibus", "Quad5-4": "Omnia, quae fecisti",
  "Quad5-5": "Stabant juxta Crucem", "Quad5-5Feria": "Miserere mihi, Domine, quoniam", "Quad5-6": "Miserere mihi, Domine, quoniam",
  "Quad6-0": "Domine, ne longe", "Quad6-1": "Judica, Domine, nocentes", "Quad6-2": "Nos autem gloriari", "Quad6-3": "In nomine Jesu",
  "Quad6-4": "Nos autem gloriari", "Quadp1-0": "Circumdederunt me gemitus", "Quadp2-0": "Exsurge, quare obdormis",
  "Quadp3-0": "Esto mihi in Deum protectorem", "Quadp3-3": "Misereris omnium, Domine, et nihil", "Quadp3-4": "Dum clamarem ad Dominum, exaudivit",
  "Quadp3-5": "Audivit Dominus, et misertus", "Quadp3-6": "Audivit Dominus, et misertus"
};

// ---------- Dates (counted as whole days, so time zones can't shift them) ----------
var DAYNAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function num(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function parts(n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
function dow(n) { return (((n + 4) % 7) + 7) % 7; }
function pad(x) { return (x < 10 ? "0" : "") + x; }
function iso(n) { var p = parts(n), y = String(p.y); while (y.length < 4) y = "0" + y; return y + "-" + pad(p.m) + "-" + pad(p.d); }
function ord(n) { var t = n % 100; return n + (t > 10 && t < 14 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"); }
function leap(y) { return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0); }
// Easter Sunday, Gregorian calendar (the "anonymous" or Meeus/Jones/Butcher method)
function easter(y) {
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((8 * b + 13) / 25) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return num(y, Math.floor(n / 31), n % 31 + 1);
}

// ---------- The hinges of one year ----------
function hinges(y) {
  var h = { y: y, E: easter(y), epi: num(y, 1, 6), xmas: num(y, 12, 25) };
  h.first = h.epi + 1 + (7 - dow(h.epi + 1)) % 7;                  // first Sunday after Epiphany (Jan. 7 to 13)
  h.sept = h.E - 63;                                                // Septuagesima
  h.pent = h.E + 49;
  h.adv = h.xmas - (dow(h.xmas) || 7) - 21;                         // first Sunday of Advent
  h.after = (h.adv - 7 - h.pent) / 7;                               // how many Sundays after Pentecost
  h.lastEpi = (h.sept - h.first) / 7;                               // how many Sundays after Epiphany before Septuagesima
  var kings = num(y, 10, 31); h.king = kings - dow(kings);          // last Sunday of October
  var cross = num(y, 9, 14); h.ember = cross + 1 + ((3 - dow(cross + 1)) + 7) % 7;  // first Wednesday after Holy Cross day
  // A Sunday after Epiphany that fits neither before Septuagesima nor after Pentecost is kept on the Saturday before (pre-1955)
  h.anticipated = h.lastEpi + 1 < 7 - Math.max(0, h.after - 24) && h.lastEpi < 6 ? h.lastEpi + 1 : 0;
  return h;
}

// Which week of the Church year a day belongs to, and which Sunday Mass its ordinary weekdays repeat
function week(n, h) {
  var o = n - h.E, d = dow(n), k, sun = d === 0, name = DAYNAMES[d];
  function w(key, sunday, weekday, title) { return { key: key, label: sun ? sunday : weekday, mass: title || sunday }; }
  function after(s) { return "Week of the " + s; }
  var s;
  if (n >= h.xmas) return w("Nat1-0", "Sunday within the Octave of Christmas", "Christmas week", "Sunday within the Octave of Christmas");
  if (n >= h.adv) { k = Math.floor((n - h.adv) / 7) + 1; return w("Adv" + k + "-0", ord(k) + " Sunday of Advent", ord(k) + " week of Advent"); }
  if (n < h.epi) return w("Nat1-0", "Sunday between the Circumcision and Epiphany", "Christmas season, before Epiphany", "Sunday within the Octave of Christmas");
  if (n < h.first) return w("Epi1-0a", "Epiphany", n === h.epi ? "Epiphany" : "Epiphany week", "1st Sunday after Epiphany");
  if (n < h.sept) { k = Math.floor((n - h.first) / 7) + 1; s = ord(k) + " Sunday after Epiphany"; return w(k === 1 ? "Epi1-0a" : "Epi" + k + "-0", s, after(s)); }
  if (o < -46) { k = Math.floor((o + 63) / 7); s = ["Septuagesima", "Sexagesima", "Quinquagesima"][k]; return w("Quadp" + (k + 1) + "-0", s + " Sunday", s + " week"); }
  if (o < -42) return { key: "Quadp3-" + d, label: o === -46 ? "Ash Wednesday" : "Days after Ash Wednesday", mass: name + " after Ash Wednesday" };
  if (o < -14) { k = Math.floor((o + 42) / 7) + 1; return w("Quad" + k + "-0", ord(k) + " Sunday of Lent", ord(k) + " week of Lent"); }
  if (o < -7) return w("Quad5-0", "Passion Sunday", "Passion week");
  if (o < 0) return w("Quad6-0", "Palm Sunday", "Holy Week");
  if (o < 7) return w("Pasc0-0", "Easter Sunday", "Easter week");
  if (o < 14) return w("Pasc1-0", "Low Sunday (1st Sunday after Easter)", "Week after Low Sunday", "Low Sunday");
  if (o < 42) { k = Math.floor(o / 7); s = ord(k) + " Sunday after Easter"; return w("Pasc" + k + "-0", s, k === 5 && o < 39 ? "Rogation week (5th Sunday after Easter)" : k === 5 ? "Ascension week" : after(s)); }
  if (o < 49) return w("Pasc6-0", "Sunday after the Ascension", "Week of the Sunday after the Ascension");
  if (o < 56) return w("Pasc7-0", "Pentecost Sunday", "Pentecost week");
  k = Math.floor((o - 49) / 7);
  if (k === 1) return w("Pent01-0a", "1st Sunday after Pentecost (Trinity Sunday)", "Week of the 1st Sunday after Pentecost (Trinity week)", "1st Sunday after Pentecost");
  s = ord(k) + " Sunday after Pentecost";
  if (k === h.after) { s += k === 24 ? " (the last)" : " (the last; it uses the 24th Sunday's Mass)"; return w("Pent24-0", s, after(s), "24th and Last Sunday after Pentecost"); }
  if (k > 23) {
    var e = 6 - (h.after - 1 - k);
    s += " (the " + ord(e) + " Sunday after Epiphany, resumed)";
    var r = w("Pent23-0", s, after(s), ord(e) + " Sunday after Epiphany, resumed"); r.resumed = e; return r;
  }
  return w("Pent" + pad(k) + "-0", s, after(s));
}

// ---------- Building the offices that fall on each day ----------
// Each office has: id, name, p (precedence), cat (order among commemorations), kind, rank label, colour, mass.
// The p numbers only express the order in the official tables of occurrence:
//   100 nothing outranks it; 97 the greatest feasts of Our Lord; 96 All Souls; 90 double of the 1st class; 86 octaves of Epiphany and
//   Corpus Christi; 85 Sundays of the 2nd class; 80 double of the 2nd class; 76 feast of Our Lord on an ordinary Sunday; 75 ordinary
//   Sunday; 68 octave day; 65 greater double; 60 double; 55 semidouble; 52 octaves of the 3rd order; 50 common octaves;
//   40 greater feria; 35 common vigil; 32 simple octave day; 31 Our Lady on Saturday; 30 simple; 20 commemoration only; 10 feria.
var RANK = { 1: ["Double of the 1st class", 90], 2: ["Double of the 2nd class", 80], M: ["Greater double", 65], D: ["Double", 60], S: ["Semidouble", 55], s: ["Simple", 30] };
var CAT = { 1: 0, 2: 0, M: 4, D: 5, S: 6, s: 13 };

function the(name) { return (/^(St\.|Sts\.|Our |All )/.test(name) ? "" : "the ") + name.replace(/ \(.*\)$/, ""); }
function saintMass(code, name, date, off) {
  var c = COMMONS[code], paschal = off >= 0 && off < 56, i = c ? (paschal && c[2]) || c[1] : code;
  if (paschal && (date === "0602" || date === "0609")) i = "Sancti tui";
  if (paschal && date === "0611") i = "Protexisti me";
  var m = +date.slice(0, 2), d = +date.slice(2);
  return { title: "Mass of " + the(name), introit: i, where: "Proper of Saints, " + MONTHS[m - 1] + " " + d + (c ? "; much of it is from the " + c[0] : "") };
}
function seasonMass(key, title, extra) {
  return { title: "Mass of " + title, introit: INTROITS[key], where: "Proper of the Season", extra: extra };
}
function sundayMass(wk) {
  if (!wk.resumed) return seasonMass(wk.key, "the " + wk.mass.replace(/^the /, ""));
  return { title: "Mass of the " + wk.mass, introit: INTROITS["Pent23-0"], where: "Proper of the Season",
    extra: "Take the prayers, Epistle and Gospel from the " + ord(wk.resumed) + " Sunday after Epiphany, and the sung parts (Introit, Gradual, Alleluia, Offertory, Communion) from the 23rd Sunday after Pentecost." };
}

function build(y, old) {
  var h = hinges(y), start = num(y, 1, 1), end = num(y, 12, 31), days = {}, n, lp = leap(y);
  function at(m, d) { return num(y, m, d); }
  function put(n, o) { (days[n] = days[n] || []).push(o); return o; }

  // --- Feasts of fixed date ---
  FEASTS.forEach(function (line) {
    var f = line.split("|"), date = f[0], m = +date.slice(0, 2), d = +date.slice(2), rank = f[2], name = f[1];
    if (!old && date === "0501") return;                             // moved to May 11 to make room for St. Joseph the Worker
    // In leap years St. Matthias and St. Gabriel fall one day later
    var n = at(m, d) + (lp && (date === "0224" || date === "0227") ? 1 : 0), off = n - h.E;
    if (rank) saint(n, date, name, rank, f[3], f[5], f[6], f[7], off, f[4]);
    (f[4] || "").split(";").forEach(function (c, i) {
      if (!c || c.charAt(0) === "=") return;
      put(n, { id: date + "c" + i, name: c, p: old ? 12 : 11, cat: 13, kind: "simple", only: true });
    });
  });
  function saint(n, date, name, rank, color, dig, mass, proper, off, comms) {
    var lord = /L/.test(dig || ""), low = !old && rank === "s", ex = !old && rank === "S";
    var label = low ? "Commemoration" : ex ? "Simple" : RANK[rank][0], p = low ? 20 : ex ? 30 : RANK[rank][1];
    var withs = (comms || "").split(";").filter(function (c) { return c.charAt(0) === "="; }).map(function (c) { return c.slice(1); });
    if (lord && !/[12]/.test(rank) && dow(n) === 0) p = 76;
    return put(n, { id: date, name: name, p: p, cat: low ? 13 : ex ? 12.5 : CAT[rank], kind: "feast", rank: rank, label: label, color: color,
      only: low, dig: +((dig || "").match(/\d/) || [0])[0], lord: lord, primary: lord && !/x/.test(dig), withs: withs,
      gospel: proper === "1", mass: saintMass(mass, name, date, off), date: n, simple: ex || rank === "s" });
  }
  if (!old) {
    saint(at(5, 1), "0501", "St. Joseph the Worker", "1", "W", "2", "Sapientia reddidit", "1", at(5, 1) - h.E).mass.where = "Proper of Saints, May 1 (added in 1955, so older missals lack it)";
    var pj = saint(at(5, 11), "0511", "Sts. Philip and James, Apostles", "2", "R", "1", "Clamaverunt ad te", "1", at(5, 11) - h.E);
    pj.mass.where = "Proper of Saints, May 1 in older missals, May 11 in later ones";
  }

  // --- Feasts that move ---
  function temporal(n, id, name, p, label, color, mass, more) {
    var o = { id: id, name: name, p: p, cat: 1, kind: "season", label: label, color: color, mass: mass };
    for (var k in more) o[k] = more[k];
    return put(n, o);
  }
  var D1 = RANK[1][0], D2 = RANK[2][0];
  var LORD1 = { rank: "1", kind: "feast", cat: 0, lord: true, primary: true, dig: 5 };

  // Holy Name: the Sunday from Jan. 2 to 5, otherwise Jan. 2
  var holyName = at(1, 2);
  for (n = at(1, 2); n <= at(1, 5); n++) if (dow(n) === 0) holyName = n;
  temporal(holyName, "HolyName", "Most Holy Name of Jesus", 80, D2, "W", { title: "Mass of the Holy Name of Jesus", introit: "In nomine Jesu", where: "after the Circumcision, Jan. 1" }, { rank: "2", kind: "feast", cat: 0, lord: true, dig: 5 });

  // Epiphany and the Holy Family
  temporal(h.epi, "Epiphany", "Epiphany of Our Lord", 100, D1, "W", { title: "Mass of the Epiphany", introit: "Ecce, advenit", where: "January 6" }, LORD1);
  var family = h.first === at(1, 13) && old ? at(1, 12) : h.first;
  temporal(family, "HolyFamily", "Holy Family of Jesus, Mary and Joseph", 87.5, RANK.M[0], "W", { title: "Mass of the Holy Family", introit: "Exsultet gaudio", where: "1st Sunday after Epiphany" }, { rank: "M", kind: "feast", cat: 4, lord: true, dig: 5, noComm: !old && h.first === at(1, 13) });

  // Seven Sorrows in Passion week
  temporal(h.E - 9, "Sorrows", "Seven Sorrows of the Blessed Virgin Mary (Friday of Passion week)", 65, RANK.M[0], "W", { title: "Mass of the Seven Sorrows", introit: "Stabant juxta Crucem", where: "Friday after Passion Sunday" }, { rank: "M", kind: "feast", cat: 4, dig: 4, gospel: true });

  if (old) temporal(h.E + 17, "Patronage", "Solemnity of St. Joseph, Patron of the Universal Church", 90, D1, "W", { title: "Mass of the Solemnity of St. Joseph", introit: "Adjutor et protector", where: "Wednesday after the 2nd Sunday after Easter" }, { rank: "1", kind: "feast", cat: 0, dig: 2 });
  temporal(h.E + 39, "Ascension", "Ascension of Our Lord", 100, D1, "W", { title: "Mass of the Ascension", introit: "Viri Galilaei", where: "Proper of the Season" }, LORD1);
  temporal(h.E + 56, "Trinity", "Trinity Sunday", 97, D1, "W", { title: "Mass of the Most Holy Trinity", introit: "Benedicta sit", where: "Proper of the Season" }, LORD1);
  temporal(h.E + 60, "Corpus", "Corpus Christi", 97, D1, "W", { title: "Mass of Corpus Christi", introit: "Cibavit eos", where: "Thursday after Trinity Sunday" }, LORD1);
  temporal(h.E + 68, "Heart", "Most Sacred Heart of Jesus", 97, D1, "W", { title: "Mass of the Sacred Heart", introit: "Cogitationes Cordis", where: "Friday of the 2nd week after Pentecost" }, LORD1);
  temporal(h.king, "King", "Our Lord Jesus Christ the King", 97, D1, "W", { title: "Mass of Christ the King", introit: "Dignus est Agnus", where: "last Sunday of October" }, LORD1);

  // All Souls, moved to Monday when November 2 is a Sunday
  var souls = at(11, 2); if (dow(souls) === 0) souls++;
  temporal(souls, "Souls", "All Souls' Day", 96, "Double, with the privileges of a 1st class day", "B", { title: "The three Masses of All Souls' Day", introit: "Requiem aeternam", where: "November 2. Any one of them is a full Mass for the day" }, { kind: "souls", noComm: true });

  // --- Sundays and seasons ---
  for (n = start; n <= end; n++) season(n);
  function season(n) {
    var o = n - h.E, d = dow(n), wk = week(n, h), name = DAYNAMES[d], sun = d === 0, x;
    var EPIMASS = { title: "Mass of the Epiphany", introit: "Ecce, advenit", where: "January 6" };
    var ASCMASS = { title: "Mass of the Ascension", introit: "Viri Galilaei", where: "Ascension Day" };
    var FERIA = "Feria (ordinary weekday)", GREAT = "Greater feria";
    function feria(color, mass, more) { return temporal(n, "feria", name + " (feria)", 10, FERIA, color, mass, more || { plain: true }); }
    function great(nm, key, more) { more = more || {}; more.kind = "greatferia"; more.cat = 10; more.always = true; if (more.gospel === undefined) more.gospel = true;
      return temporal(n, "feria", nm, more.p || 40, more.lab || GREAT, "V", key.title ? key : seasonMass(key, nm), more); }
    function sunday(p, label, color, more) { more = more || {}; more.kind = "sunday"; more.gospel = true; more.always = true;
      return temporal(n, "sunday", wk.label, p, label, color, more.mass || sundayMass(wk), more); }
    var CL1 = old ? "Sunday of the 1st class (semidouble)" : "Sunday of the 1st class (double)", CL2 = old ? "Sunday of the 2nd class (semidouble)" : "Sunday of the 2nd class (double)",
        CL = old ? "Ordinary Sunday (semidouble)" : "Ordinary Sunday (double)";

    // Christmas to Epiphany
    if (n >= h.xmas) {
      x = n - h.xmas;
      if (x === 0) return temporal(n, "Christmas", "Christmas: the Nativity of Our Lord", 100, D1, "W", { title: "The three Masses of Christmas", introit: "Dominus dixit (midnight), Lux fulgebit (dawn), Puer natus (day)", where: "December 25", extra: "St. Anastasia is commemorated in the dawn Mass. The last Gospel of the day Mass is the Epiphany Gospel (Matthew 2, the Wise Men)." }, LORD1);
      var satSun = h.xmas + (7 - dow(h.xmas)) % 7;    // the Sunday from Dec. 25 to 31
      var OCT = { title: "Mass of the days within the Octave of Christmas", introit: "Puer natus", where: "3rd Mass of Christmas, with the Epistle and Gospel of the 2nd (dawn) Mass" };
      if (satSun > h.xmas + 3 && n === satSun) return sunday(75, CL, "W", { mass: seasonMass("Nat1-0", "the Sunday within the Octave of Christmas") });
      if (satSun <= h.xmas + 3 && old && x === 5) return temporal(n, "sunday", "Sunday within the Octave of Christmas (kept today)", 75, CL, "W", seasonMass("Nat1-0", "the Sunday within the Octave of Christmas"), { kind: "sunday", gospel: true });
      if (n === satSun && !old && x > 0) return sunday(75, CL, "W", { mass: seasonMass("Nat1-0", "the Sunday within the Octave of Christmas") });
      return temporal(n, "octNat", ord(x + 1) + " day within the Octave of Christmas", 52, old ? "Semidouble" : "Day within the Octave of Christmas", "W", OCT, { kind: "octave", cat: 7 });
    }
    if (n < h.epi) {
      x = parts(n).d;
      if (x === 1) return;
      if (old) {
        if (x < 5) { var oc = [["St. Stephen", "R", "Sederunt principes", "December 26"], ["St. John", "W", "In medio Ecclesiae", "December 27"], ["the Holy Innocents", "R", "Ex ore infantium", "December 28"]][x - 2];
          return temporal(n, "octday", "Octave Day of " + oc[0], 32, "Simple", oc[1], { title: "Mass of the Octave Day of " + oc[0], introit: oc[2], where: "as on the feast, " + oc[3] }, { kind: "octave", cat: 12, simple: true }); }
        return temporal(n, "vigEpi", "Vigil of the Epiphany", 75, "Privileged vigil of the 2nd class (semidouble)", "W", { title: "Mass of the Vigil of the Epiphany", introit: "Dum medium silentium", where: "January 5", extra: "It is the Mass of the Sunday within the Octave of Christmas with its own Gospel." }, { kind: "vigil", cat: 1.5, gospel: true });
      }
      return feria("W", { title: "Mass of the Circumcision", introit: "Puer natus", where: "January 1", extra: "Said without the Creed." }, { plain: true, quiet: true });
    }
    if (n > h.epi && n < at(1, 13)) {
      if (sun || n === family) temporal(n, "sunday", "1st Sunday after Epiphany", 75, CL, "W", sundayMass(week(h.first, h)), { kind: "sunday", gospel: false, always: true });
      if (old) return temporal(n, "octEpi", ord(n - h.epi + 1) + " day within the Octave of the Epiphany", 86, "Semidouble", "W", EPIMASS, { kind: "octave", cat: 2, order2: true });
      if (sun) return;
      return feria("W", { title: EPIMASS.title, introit: EPIMASS.introit, where: EPIMASS.where, extra: "Said without the Creed." }, { plain: true, quiet: true });
    }
    if (n === at(1, 13)) {
      if (old) return temporal(n, "octEpi", "Octave Day of the Epiphany", 87, RANK.M[0], "W", { title: "Mass of the Octave Day of the Epiphany", introit: "Ecce, advenit", where: "January 13" }, { kind: "octave", cat: 3, order2: true, noComm: true });
      if (!sun) return temporal(n, "Baptism", "Commemoration of the Baptism of Our Lord", 65, RANK.M[0], "W", { title: "Mass of the Baptism of Our Lord", introit: "Ecce, advenit", where: "January 13, printed as the Octave Day of the Epiphany in older missals" }, { kind: "feast", rank: "M", cat: 4, lord: true, dig: 5 });
      return;
    }
    if (n === h.epi) return;

    // After Epiphany, and Septuagesima
    if (n < h.sept) {
      if (sun) return sunday(75, CL, "G");
      if (old && h.anticipated && n === h.sept - 1) {
        x = ord(h.anticipated) + " Sunday after Epiphany";
        temporal(n, "sunday", x + " (kept a day early)", 75, CL, "G", { title: "Mass of the " + x, introit: INTROITS["Epi" + h.anticipated + "-0"], where: "Proper of the Season", extra: "This Sunday has no place later in the year, so it is kept on the Saturday before Septuagesima." }, { kind: "sunday", gospel: true });
      }
      return feria("G", sundayMass(wk));
    }
    if (o < -46) {
      if (sun) return sunday(85, CL2, "V");
      x = sundayMass(wk); x.extra = "On weekdays the Tract is left out.";
      return feria("V", x);
    }

    // Lent
    if (o < 0) {
      if (o === -46) return great("Ash Wednesday", "Quadp3-3", { p: 100, lab: "Privileged feria", priv: true });
      if (o < -42) return great(name + " after Ash Wednesday", "Quadp3-" + d, { lent: true });
      if (o === -7) return sunday(100, CL1, old ? "V" : "R", { officeOnly: true, colorNote: old ? "Violet" : "Red for the blessing and procession of palms, violet for the Mass", palm: true, first: true });
      if (o > -7) {
        var hw = ["Monday of Holy Week", "Tuesday of Holy Week", "Wednesday of Holy Week", "Holy Thursday (Maundy Thursday)", "Good Friday", "Holy Saturday"][o + 6];
        var hm = [null, null, null,
          { title: "Mass of the Lord's Supper", introit: "Nos autem gloriari", where: "Holy Week", extra: old ? "Celebrated in the morning." : "Celebrated in the evening. The Chrism Mass is said in cathedrals in the morning." },
          { title: old ? "Mass of the Presanctified" : "Solemn Afternoon Liturgy of the Passion", where: "Holy Week. There is no Mass today, so there is no Introit" },
          { title: old ? "Holy Saturday ceremonies and first Mass of Easter" : "Easter Vigil and Mass", where: "Holy Week. The Mass has no Introit", extra: old ? "Celebrated in the morning, with twelve prophecies." : "Celebrated during the night before Easter Sunday, with four lessons." }][o + 6];
        var hk = ["Quad6-1", "Quad6-2", "Quad6-3"][o + 6];
        x = great(hw, hm || hk, { p: 100, lab: o > -4 ? "Privileged feria, " + D1.toLowerCase() : "Privileged feria", priv: true, noComm: o > -4 });
        if (o === -3) x.color = "W";
        if (o === -2) { x.color = "B"; if (!old) x.colorNote = "Black; violet for Communion"; }
        if (o === -1) { x.color = "V"; x.colorNote = "Violet, then white for the Mass"; }
        return x;
      }
      if (sun) return sunday(100, CL1, "V", { first: true, colorNote: o === -21 ? "Rose (or violet)" : "", colorAlt: o === -21 ? "P" : "" });
      x = o < -14 ? name + " of the " + wk.label : name + " of Passion week";
      var ember = o === -39 || o === -37 || o === -36;
      return great((ember ? "Ember " : "") + x, o === -9 ? "Quad5-5Feria" : "Quad" + (Math.floor((o + 42) / 7) + 1) + "-" + d, { lent: true, ember: ember });
    }

    // Easter to Pentecost
    if (o < 8) {
      if (o === 0) return temporal(n, "Easter", "Easter Sunday: the Resurrection of Our Lord", 100, D1, "W", seasonMass("Pasc0-0", "Easter Sunday"), LORD1);
      if (o === 7) return sunday(100, old ? "Greater double, Sunday of the 1st class" : CL1, "W", { first: true });
      return temporal(n, "octEaster", name + " of Easter week", 100, o < 3 ? D1 : old ? "Semidouble, privileged octave of the 1st order" : "Double, privileged octave", "W", seasonMass("Pasc0-" + d, "Easter " + name), { kind: "octave", cat: 2, noComm: o < 3 || !old });
    }
    if (o < 39) {
      if (old && o > 17 && o < 24 && !sun) temporal(n, "octJos", ord(o - 16) + " day within the Octave of St. Joseph", 50, "Semidouble", "W", { title: "Mass of the Solemnity of St. Joseph", introit: "Adjutor et protector", where: "Wednesday after the 2nd Sunday after Easter" }, { kind: "octave", cat: 8, common: true });
      if (old && o === 21) temporal(n, "octJos", "Octave of St. Joseph", 50, "Semidouble", "W", null, { kind: "octave", cat: 8, common: true });
      if (old && o === 24) temporal(n, "octJos", "Octave Day of St. Joseph", 68, RANK.M[0], "W", { title: "Mass of the Solemnity of St. Joseph", introit: "Adjutor et protector", where: "Wednesday after the 2nd Sunday after Easter" }, { kind: "octave", cat: 3, octaveDay: true });
      if (sun) return sunday(75, CL, "W");
      if (o === 36) return great("Rogation Monday", "Pasc5-1", { always: old });
      if (o === 38) temporal(n, "vigil", "Vigil of the Ascension", 35, "Common vigil", "W", { title: "Mass of the Vigil of the Ascension", introit: "Vocem jucunditatis", where: "Proper of the Season" }, { kind: "vigil", cat: 11, gospel: true });
      return feria("W", sundayMass(wk));
    }
    if (o === 39) return;
    if (o < 49) {
      if (o === 48) return temporal(n, "vigPent", "Vigil of Pentecost", 100, old ? "Privileged vigil of the 1st class (semidouble)" : "Privileged vigil (double)", "R", seasonMass("Pasc6-6", "the Vigil of Pentecost", "The Introit is used only in private Masses; the solemn Mass follows the prophecies and has none."), { kind: "vigil", cat: 1, officeOnly: true, colorNote: "Violet for the prophecies and blessing of the font, red for the Mass", noComm: !old });
      if (old) {
        if (o < 46 && o !== 42) return temporal(n, "octAsc", ord(o - 38) + " day within the Octave of the Ascension", 52, "Semidouble", "W", ASCMASS, { kind: "octave", cat: 7 });
        if (o === 42) { temporal(n, "octAsc", "Octave of the Ascension", 52, "Semidouble", "W", null, { kind: "octave", cat: 7 }); return sunday(75, CL, "W"); }
        if (o === 46) return temporal(n, "octAsc", "Octave Day of the Ascension", 68, RANK.M[0], "W", ASCMASS, { kind: "octave", cat: 3, octaveDay: true });
        return temporal(n, "friAsc", "Friday after the Octave of the Ascension", 49, "Semidouble", "W", sundayMass(wk), { kind: "octave", cat: 9 });
      }
      if (sun) return sunday(75, CL, "W");
      return feria("W", { title: ASCMASS.title, introit: ASCMASS.introit, where: ASCMASS.where, extra: "Said without the Creed." }, { plain: true, quiet: true });
    }
    if (o < 56) {
      if (o === 49) return temporal(n, "Pentecost", "Pentecost Sunday", 100, D1, "R", seasonMass("Pasc7-0", "Pentecost Sunday"), LORD1);
      var pe = o === 52 || o === 54 || o === 55;
      return temporal(n, "octPent", (pe ? "Ember " : "") + name + " of Pentecost week", 100, o < 52 ? D1 : old ? "Semidouble, privileged octave of the 1st order" : "Double, privileged octave", "R", seasonMass("Pasc7-" + d, (pe ? "Ember " : "") + name + " of Pentecost week"), { kind: "octave", cat: 2, noComm: o < 52 || !old, ember: pe });
    }

    // After Pentecost
    if (n < h.adv) {
      if (old) {
        var CORPUS = { title: "Mass of Corpus Christi", introit: "Cibavit eos", where: "Thursday after Trinity Sunday" }, HEART = { title: "Mass of the Sacred Heart", introit: "Cogitationes Cordis", where: "Friday of the 2nd week after Pentecost" };
        if (o > 60 && o < 67 && !sun) temporal(n, "octCorpus", ord(o - 59) + " day within the Octave of Corpus Christi", 86, "Semidouble", "W", CORPUS, { kind: "octave", cat: 2, order2: true });
        if (o === 63) temporal(n, "octCorpus", "Octave of Corpus Christi", 50, "Semidouble", "W", null, { kind: "octave", cat: 2, order2: true });
        if (o === 67) temporal(n, "octCorpus", "Octave Day of Corpus Christi", 87, RANK.M[0], "W", CORPUS, { kind: "octave", cat: 3, order2: true });
        if (o > 68 && o < 75) temporal(n, "octHeart", sun ? "Octave of the Sacred Heart" : ord(o - 67) + " day within the Octave of the Sacred Heart", 52, "Semidouble", "W", HEART, { kind: "octave", cat: 7 });
        if (o === 75) temporal(n, "octHeart", "Octave Day of the Sacred Heart", 68, RANK.M[0], "W", HEART, { kind: "octave", cat: 3, octaveDay: true });
      }
      if (sun) {
        var corpusSunday = old && o === 63;
        if (o === 56) return temporal(n, "sunday", "1st Sunday after Pentecost", 75, CL, "G", sundayMass(wk), { kind: "sunday", gospel: true, always: true });
        return sunday(corpusSunday ? 87 : 75, corpusSunday ? "Sunday within a privileged octave (semidouble)" : CL, old && (o === 63 || o === 70) ? "W" : "G");
      }
      if (n === h.ember || n === h.ember + 2 || n === h.ember + 3) {
        x = "Ember " + name + " of September";
        return great(x, { title: "Mass of " + x, introit: { 3: "Exsultate Deo", 5: "Laetetur cor", 6: "Venite, adoremus" }[d], where: "after the 17th Sunday after Pentecost in most missals" }, { ember: true });
      }
      if (old && h.after === 23 && n === h.adv - 8) temporal(n, "sunday", "23rd Sunday after Pentecost (kept a day early)", 75, CL, "G", { title: "Mass of the 23rd Sunday after Pentecost", introit: INTROITS["Pent23-0"], where: "Proper of the Season", extra: "This year the last Sunday comes right after the 22nd, so the 23rd is kept on the Saturday before." }, { kind: "sunday", gospel: true });
      return feria("G", sundayMass(wk));
    }

    // Advent
    var a = n - h.adv;
    if (parts(n).d === 24 && parts(n).m === 12) {
      if (sun) temporal(n, "sunday", wk.label, 85, CL2, "V", sundayMass(wk), { kind: "sunday", gospel: true, always: true });
      return temporal(n, "vigNat", "Vigil of Christmas (Christmas Eve)", 101, "Privileged vigil of the 1st class", "V", { title: "Mass of the Vigil of Christmas", introit: "Hodie scietis", where: "December 24" }, { kind: "vigil", cat: 1, eve: true });
    }
    if (sun) return sunday(a === 0 || !old ? 100 : 85, a === 0 || !old ? CL1 : CL2, "V", { first: a === 0 || !old, colorNote: a === 14 ? "Rose (or violet)" : "", colorAlt: a === 14 ? "P" : "" });
    var ae = a === 17 || a === 19 || a === 20;
    if (ae) return great("Ember " + name + " of Advent", "Adv3-" + d, { ember: true, advent: true });
    x = sundayMass(wk); x.extra = "On weekdays the Alleluia and its verse are left out.";
    return great(name + " of the " + wk.label, x, { advent: true, gospel: false });
  }

  // --- Vigils ---
  function vigil(date, name, introit, color, where, proper) {
    var m = +date.slice(0, 2), d = +date.slice(2), n = at(m, d) + (lp && date === "0223" ? 1 : 0), early = "";
    if (dow(n) === 0) { if (!old) return; n--; early = " (kept a day early)"; }       // 1955: a vigil on a Sunday is dropped
    put(n, { id: "vigil", name: "Vigil of " + name + early, p: 35, cat: 11, kind: "vigil", label: "Common vigil", color: color || "V", gospel: proper,
      mass: { title: "Mass of the Vigil of " + name, introit: introit, where: "Proper of Saints, " + MONTHS[m - 1] + " " + d + (introit === "Ego autem" ? "; from the Common of Vigils of Apostles" : "") } });
  }
  vigil("0623", "the Nativity of St. John the Baptist", "Ne timeas, Zacharia", "", "", true);
  vigil("0628", "Sts. Peter and Paul", "Dicit Dominus Petro", "", "", true);
  vigil("0809", "St. Lawrence", "Dispersit, dedit", "", "", false);
  vigil("0814", "the Assumption", "Vultum tuum", "", "", false);
  if (old) {
    vigil("0223", "St. Matthias", "Ego autem"); vigil("0724", "St. James", "Ego autem"); vigil("0823", "St. Bartholomew", "Ego autem");
    vigil("0920", "St. Matthew", "Ego autem", "", "", true); vigil("1027", "Sts. Simon and Jude", "Intret in conspectu"); vigil("1031", "All Saints", "Judicant Sancti", "", "", false);
    vigil("1129", "St. Andrew", "Dominus secus mare", "", "", true); vigil("1207", "the Immaculate Conception", "Venite, audite"); vigil("1220", "St. Thomas", "Ego autem");
  }

  // --- Octaves of saints (all suppressed in 1955) ---
  function octave(m, d, name, introit, color, from, to, last, skipDay) {
    for (var i = from; i <= to; i++) {
      var n = at(m, d) + i, isLast = i === 7;
      put(n, { id: "oct" + m, name: isLast ? "Octave Day of " + name : ord(i + 1) + " day within the Octave of " + name, p: isLast ? 68 : 50, cat: isLast ? 3 : 8, kind: "octave",
        label: isLast ? RANK.M[0] : "Semidouble", color: color, common: !isLast, octaveDay: isLast,
        mass: { title: isLast ? "Mass of the Octave Day of " + name : "Mass of " + name, introit: isLast && m === 6 && d === 29 ? "Sapientiam Sanctorum" : introit, where: isLast && m === 6 && d === 29 ? "July 6" : "as on the feast, " + MONTHS[m - 1] + " " + d } });
    }
  }
  if (old) {
    octave(6, 24, "St. John the Baptist", "De ventre", "W", 1, 7);
    octave(6, 29, "Sts. Peter and Paul", "Mihi autem nimis", "R", 2, 7);        // June 30 belongs to St. Paul
    octave(8, 15, "the Assumption", "Signum magnum", "W", 1, 6);               // the octave day became the Immaculate Heart in 1944
    octave(11, 1, "All Saints", "Gaudeamus omnes", "W", 1, 7);
    octave(12, 8, "the Immaculate Conception", "Gaudens gaudebo", "W", 1, 7);
    put(at(8, 17), { id: "oct8L", name: "Octave Day of St. Lawrence", p: 32, cat: 12, kind: "octave", simple: true, label: "Simple", color: "R", mass: { title: "Mass of the Octave Day of St. Lawrence", introit: "Probasti, Domine", where: "August 17" } });
  }

  // --- Sort out what falls together, and move the great feasts that are crowded out ---
  var out = {}, waiting = [];
  for (n = start; n <= end; n++) {
    var list = days[n] || [], first = list.filter(function (o) { return !o.only; });
    // The octave day of Corpus Christi gives way only to primary feasts, so not to the Precious Blood
    if (list.some(function (o) { return o.id === "octCorpus" && o.p === 87; })) first.forEach(function (o) { if (o.id === "0701") o.p = 86.5; });
    // the nobler feast wins between equals
    function rankSort(a, b) { return b.p - a.p || (b.dig || 0) - (a.dig || 0); }
    first.sort(rankSort);
    // A place is free for a moved feast if no 1st or 2nd class feast, Sunday or privileged day is there
    function open(cand) {
      return !list.some(function (o) { return (o.kind === "feast" && (o.rank === "1" || o.rank === "2")) || o.kind === "sunday" || o.p > 87.9 ||
        (o.p > 74 && (cand.rank === "2" || o.kind !== "octave")); });
    }
    for (var w = 0; w < waiting.length; w++) if (open(waiting[w])) {
      var moved = waiting.splice(w, 1)[0], copy = {};
      for (var key in moved) copy[key] = moved[key];
      copy.from = moved.date; copy.p = RANK[moved.rank][1];
      list.push(copy); first.push(copy); first.sort(rankSort); days[n] = list;
      break;
    }
    var win = first[0], bumped = [];
    first.slice(1).forEach(function (o) { if (o.kind === "feast" && (o.rank === "1" || o.rank === "2") && !o.from) bumped.push(o); });
    if (bumped.length) {
      waiting = waiting.concat(bumped).sort(function (a, b) { return a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : (b.dig || 0) - (a.dig || 0) || a.date - b.date; });   // nobler first, then the one impeded first
      list = list.filter(function (o) { return bumped.indexOf(o) < 0; });
      bumped.forEach(function (o) { o.date = o.date || n; });
    }
    out[n] = decide(n, list, win, bumped);
  }

  if (old) resume();

  // Pre-1955: a Sunday Mass crowded out by a feast may be said on the first free weekday (O'Connell, pp. 54-55).
  // If the week has an ordinary weekday, that day already repeats the Sunday Mass; otherwise it is a choice on the first low-ranking day.
  function resume() {
    for (var n = start; n <= end; n++) {
      var x = out[n], lost = dow(n) === 0 && x.win.kind === "feast" && /[12]/.test(x.win.rank) && (days[n] || []).some(function (o) { return o.kind === "sunday" && o.p === 75; });
      if (!lost || n < h.first || n > h.adv) continue;
      var wkdays = [1, 2, 3, 4, 5, 6].map(function (i) { return out[n + i]; }).filter(Boolean);
      if (wkdays.some(function (w) { return w.win.plain; })) continue;
      [function (w) { return w.p === 30; }, function (w) { return w.kind === "bvm"; }, function (w) { return w.kind === "octave" && w.p === 32; }, function (w) { return w.common; }].some(function (test) {
        var hit = wkdays.filter(function (w) { return test(w.win); })[0];
        if (hit) hit.options.push({ why: "The priest may use last Sunday's Mass, which a feast displaced", m: sundayMass(x.week) });
        return !!hit;
      });
    }
  }

  function decide(n, list, win, bumped) {
    var d = dow(n), off = n - h.E, wk = week(n, h), options = [], notes = [], coms, mass;
    var vig = list.filter(function (o) { return o.kind === "vigil" && o.id === "vigil"; })[0];
    var gf = list.filter(function (o) { return o.kind === "greatferia"; })[0];

    // Our Lady on Saturday, when nothing higher than a simple feast falls on an ordinary Saturday
    if (d === 6 && win.p <= 30 && !vig) {
      var cm = (n >= h.xmas || n <= at(2, 2)) ? "Vultum tuum" : "Salve, sancta Parens";
      win = { id: "bvm", name: "Our Lady on Saturday", p: 31, kind: "bvm", label: "Simple", color: "W", mass: { title: "Mass of Our Lady on Saturday", introit: cm, where: "Masses of the Blessed Virgin on Saturday, choosing the one for the season" } };
      list = list.filter(function (o) { return !o.plain; });
    }
    // In Advent (outside Ember days) an Apostle's vigil has its own Mass, with the feria commemorated
    if (vig && win === gf && gf.advent && !gf.ember) win = vig;

    var others = list.filter(function (o) { return o !== win && !o.plain && o.kind !== "bvm"; });
    coms = old ? commemorate(win, others, d) : commemorate55(win, others, d);
    mass = win.mass;

    // Choices the rubrics leave to the priest
    var lentFeria = gf && (gf.lent || gf.ember || off === 36);
    if (old) {
      var free = (win.kind === "feast" && /[MDS]/.test(win.rank) && !win.lord) || (win.kind === "octave" && !win.order2 && win.p < 70);
      if (free && lentFeria && !gf.priv && gf !== win) options.push({ why: "At low Mass the priest may use the weekday's Mass instead", m: gf.mass });
      if (free && vig) options.push({ why: "At low Mass the priest may use the vigil's Mass instead", m: vig.mass });
      if (win === gf && vig) options.push({ why: "At low Mass the priest may use the vigil's Mass instead", m: vig.mass });
      if (win === vig && gf) options.push({ why: "The priest may use the weekday's Mass instead", m: gf.mass });
    } else {
      if (gf && gf.lent && !gf.priv) {
        if (win.kind === "feast" && /[MD]/.test(win.rank)) options.push({ why: "The priest may use the Lenten weekday's Mass instead", m: gf.mass });
        else if (win === gf) others.forEach(function (o) { if (o.kind === "feast" && !o.only) options.push({ why: "The priest may use the feast's Mass instead", m: o.mass }); });
      }
      if (win.plain && !win.quiet && !(off >= 0 && off < 56)) others.forEach(function (o) {
        if (o.kind === "feast" && o.only) options.push({ why: "The priest may use the commemorated saint's Mass instead", m: o.mass });
      });
    }
    if (((win.plain && !win.quiet) || win.kind === "bvm" || (win.kind === "feast" && win.p === 30)) && !(n < at(1, 13) || (off > 39 && off < 48)))
      notes.push("On this day the priest may also choose a votive Mass or a Requiem.");

    // Notes
    if (win.from) { var fp = parts(win.from); notes.push("Moved here from " + MONTHS[fp.m - 1] + " " + fp.d + ", where a higher day took its place."); }
    bumped.forEach(function (o) {
      o.bumpedFrom = n;
      notes.push(o.name + " falls today but gives way, and is moved to the next free day.");
      if (!old && o.rank === "1" && win.kind === "sunday" && n > h.adv && n < h.xmas) notes.push("Masses of that feast are still permitted today, except the community's main Mass.");
    });
    var lit = at(4, 25); if (lit === h.E) lit += 2;
    if (n === lit) notes.push("Greater Litanies: where the procession is held, the Rogation Mass (Exaudivit) follows it in violet. Otherwise the litanies are commemorated.");
    if (off >= 36 && off <= 38) notes.push("Rogation day: where the procession is held, the Rogation Mass (Exaudivit) follows it in violet.");
    if (win.id === "0202" || list.some(function (o) { return o.id === "0202"; })) notes.push("Candles are blessed before Mass.");
    if (old && win.id === "1228" && d === 0) { win = clone(win); win.color = "R"; }

    // Pre-1955: the last Gospel comes from the first commemoration that has a Gospel of its very own
    var last = "";
    if (old) coms.some(function (c) { if (!c.office && c.gospel && c.has) { last = c.name; return true; } return false; });

    return { n: n, win: win, coms: coms, mass: mass, options: options, notes: notes.filter(Boolean), week: wk, last: last, fast: fasting(n, h, old),
      ember: !!(list.some(function (o) { return o.ember; })) };
  }
  function clone(o) { var c = {}; for (var k in o) c[k] = o[k]; return c; }
  function item(o, extra) {
    var name = o.name + (o.withs && o.withs.length ? " (with " + o.withs.join(", ") + ")" : "");
    return { id: o.id, name: name, low: !!(extra && extra.low), office: !!(extra && extra.office), gospel: o.gospel, has: true, cat: o.cat, always: o.always };
  }
  function partners(win) { return (win.withs || []).map(function (c) { return { id: "with", name: c, cat: -1, has: true }; }); }

  // Pre-1955 commemorations (Additiones, title VII; and O'Connell on low and sung Masses)
  function commemorate(win, others, d) {
    if (win.noComm || win.id === "0101" || win.id === "Christmas" || win.id === "Easter" || win.id === "Pentecost" || win.id === "Epiphany" || win.id === "Ascension") return partners(win);
    var res = [];
    others.forEach(function (o) {
      var low = false, isOct = o.kind === "octave";
      if (win.kind === "vigil" && win.eve && o.kind !== "sunday") return;
      if (win.rank === "1" && win.kind === "feast") {
        if (win.id === "0701" && (o.id === "octHeart" || o.id === "octCorpus")) return;    // the same mysteries of Our Lord
        if (o.kind === "sunday" || o.id === "vigEpi" || o.kind === "greatferia" || (isOct && (o.order2 || o.cat === 7))) low = false;
        else if (win.primary) return;                                       // a primary 1st class feast of Our Lord admits no saint
        else if ((o.kind === "feast" && /[MDS]/.test(o.rank)) || o.octaveDay) low = true;
        else return;
      } else if (win.rank === "2" && win.kind === "feast") {
        if (o.common) return;
        if (o.id === "vigil" && d === 0) return;
        if (o.simple || o.only || o.cat === 13) low = true;
      }
      if (win.kind === "sunday" && o.kind === "sunday") return;
      if (win.id === "1226" || win.id === "1227" || win.id === "1228") if (o.kind === "sunday") return;
      res.push(item(o, { low: low, office: win.officeOnly }));
    });
    res.sort(function (a, b) { return a.cat - b.cat; });
    return partners(win).concat(res);
  }

  // 1955 commemorations (decree, title III)
  function commemorate55(win, others, d) {
    if (win.noComm || win.id === "0101" || win.id === "Christmas" || win.id === "Easter" || win.id === "Pentecost" || win.id === "Epiphany" || win.id === "Ascension") return partners(win);
    var always = [], rest = [];
    others.forEach(function (o) {
      if (win.kind === "sunday" && o.kind === "sunday") return;
      if (o.kind === "octave" && others.some(function (q) { return q.kind === "sunday"; })) return;
      if (o.always && !(win.eve && o.kind !== "sunday")) always.push(item(o));
      else if (!win.eve) rest.push(item(o));
    });
    rest.sort(function (a, b) { return a.cat - b.cat; });
    var top = (win.kind === "feast" && win.rank === "1") || win.first || win.priv || win.eve || win.officeOnly;
    var limit = top ? 0 : (win.kind === "feast" && win.rank === "2") || win.kind === "sunday" ? 1 : 2;
    return partners(win).concat(always, rest.slice(0, Math.max(0, Math.min(limit, 2 - always.length))));
  }
  return out;
}

// ---------- Fasting and abstinence ----------
// Pre-1955: 1917 Code of Canon Law, canons 1250 to 1254. 1955: the same law with the changes made in 1955 to 1957.
function fasting(n, h, old) {
  var p = parts(n), d = dow(n), o = n - h.E, md = p.m * 100 + p.d, r = { fast: false, abstain: false, text: "", us: "" };
  var lent = o >= -46 && o < 0;
  var holy = { 101: 1, 106: 1, 319: 1, 629: 1, 815: 1, 1101: 1, 1208: 1, 1225: 1 }[md] || o === 39 || o === 60;
  var usHoly = { 101: 1, 815: 1, 1101: 1, 1208: 1, 1225: 1 }[md] || o === 39;
  if (d === 0) return r;
  function both(us) { r.fast = r.abstain = true; r.us = us || ""; }
  if (lent) {
    r.fast = true;
    if (o === -46 || d === 5) r.abstain = true;
    else if (o === -1) { r.abstain = true; r.text = old ? "Fast and abstinence until noon" : "Fast and abstinence until midnight"; }
    else if (d === 6) { r.abstain = true; r.us = o === -36 ? "PARTIAL" : "fast only"; }
    if (o === -39) both("PARTIAL");
  } else {
    var a = n - h.adv;
    if (o === 52 || o === 55 || n === h.ember || n === h.ember + 3 || a === 17 || a === 20 || o === 48) both("PARTIAL");
    if (o === 54 || n === h.ember + 2 || a === 19) both();
    if (md === 1224) both();
    if (old && md === 814) both();
    if (old && md === 1031) both(d === 5 ? "" : "PARTIAL");
    if (!old && md === 1207) both();
    if (d === 5 && !r.abstain && !holy) r.abstain = true;
    if (d === 5 && holy && !usHoly) r.us = "Friday abstinence still applies";
  }
  if (!r.text) r.text = r.fast && r.abstain ? "Fast and abstinence" : r.fast ? "Fast" : r.abstain ? "Abstinence from meat" : d === 5 && holy ? "None (holy day of obligation)" : "";
  if (r.us === "PARTIAL") r.us = "partial abstinence (meat once, at the main meal)";
  if (!old && md === 1031) r.note = "The vigil of All Saints was suppressed in 1955. The U.S. bishops later dispensed from its fast, but some groups still keep it.";
  if (!old && md === 814) r.note = "In 1957 this vigil's fast was moved to December 7.";
  if (old && md === 1207) r.note = "In 1957 the Assumption vigil's fast was moved to today, and many groups using the older calendar keep it now.";
  return r;
}

// ---------- Asking for one day ----------
var cache = {};
function day(n, old) {
  var y = parts(n).y, k = y + (old ? "old" : "new");
  if (!cache[k]) cache[k] = build(y, old);
  return cache[k][n];
}

if (typeof module !== "undefined" && module.exports) { module.exports = { day: day, num: num, iso: iso, parts: parts, dow: dow, easter: easter, hinges: hinges, week: week }; }
if (!root || !root.document) return;
// ---------- The calendar on the page ----------
var SOURCES = [
  ["1955 rules: the decree Cum nostra hac aetate, March 23, 1955 (English text)", "https://www.romanitaspress.com/cum-nostra-hac-aetate"],
  ["1955 Holy Week: the decree Maxima redemptionis, November 16, 1955 (English text)", "https://www.catholicculture.org/culture/library/view.cfm?recnum=11136"],
  ["Pre-1955 rules: the general rubrics as reformed by St. Pius X, with the official tables of feasts (Latin, at Divinum Officium)", "https://www.divinumofficium.com/www/horas/Help/rubrics.html"],
  ["Which Mass to use, and commemorations: J. O'Connell, The Celebration of Mass (1940), pp. 48-56 and 174-179", "https://isidore.co/misc/Res%20pro%20Deo/ITOPL_OCR-layer-only/11a.%20Liturgy/d-The%20Celebration%20of%20Mass-%20O'Connel%201940_OCR.txt"],
  ["Fasting: 1917 Code of Canon Law, canons 1250 to 1254", "https://fatima.org/wp-content/uploads/2020/03/Canon-Law-Fast-and-Abstience.pdf"],
  ["Fasting changes from 1949 to 1957, including U.S. rules", "https://acatholiclife.blogspot.com/2024/04/how-fasting-on-vigils-was-reduced-over.html"],
  ["Checked against: the Divinum Officium calendar (1954 and 1955 settings), which also supplied the opening words of the Masses", "https://www.divinumofficium.com/"],
  ["Checked against: the Traditio calendar for 2027 (pre-1955)", "http://www.traditio.com/cal.htm"]
];
var DOUBTS = [
  "This is the calendar of the whole Church. Feasts kept only in one country, diocese or order are not included, such as the North American Martyrs in the U.S.",
  "In some years the 1955 decree and the Divinum Officium calendar disagree, mostly on moving a feast crowded out by a higher day. This calendar follows the decree.",
  "Before 1955, extra prayers for the season were added on lower-ranking days. They are not listed here, but your missal gives them.",
  "Where a group keeps its own ordo, follow the ordo."
];
var COLORS = { W: "White", R: "Red", G: "Green", V: "Violet", B: "Black", P: "Rose" };

var css = document.createElement("style");
css.textContent = [
  ".cal-month { font-size:1.4rem; text-align:center; margin:8px 0 0; }",
  "#cal .cal-nav { display:grid; grid-template-columns:1fr 2fr 1fr; gap:8px; margin-top:14px; }",
  "#cal button, #cal input { margin:0; min-width:0; clip-path:none; }",
  "#cal .cal-nav button { padding:10px 2px; }",
  "#cal .cal-nav input { grid-column:1 / -1; font-size:16px; -webkit-appearance:none; appearance:none; min-height:46px; }",
  ".cal-versions { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:12px 0; }",
  "#cal .cal-versions button { padding:9px; background:transparent; color:var(--dim); border:1px solid var(--line); }",
  "#cal .cal-versions button[aria-pressed=true] { color:var(--g); border:2px solid var(--gold); }",
  ".cal-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:3px; }",
  ".cal-head { text-align:center; font-size:.8rem; color:var(--dim); }",
  "#cal .cal-cell { position:relative; display:flex; flex-direction:column; align-items:center; justify-content:flex-start; gap:2px; width:100%; min-height:66px; padding:0 0 3px; border:1px solid var(--line); background:transparent; color:var(--text); font-weight:normal; letter-spacing:normal; }",
  "#cal .cal-cell:hover { background:transparent; color:var(--text); }",
  "#cal .cal-cell.cal-now .cal-num { background:var(--g); color:#000; padding:0 4px; }",
  "#cal .cal-cell.cal-picked { border:2px solid var(--gold); }",
  ".cal-line { display:block; align-self:stretch; height:5px; }",
  ".cal-num { font-size:.9rem; line-height:1.3; }",
  ".cal-icons { display:flex; flex-wrap:wrap; justify-content:center; gap:2px; }",
  ".cal-ic { width:14px; height:14px; fill:none; stroke:var(--g); stroke-width:1.4; stroke-linecap:round; stroke-linejoin:round; }",
  "html:not(.green) .cal-ic-meat { stroke:#7fc0f0; } html:not(.green) .cal-ic-fast { stroke:#c9a8ff; } html:not(.green) .cal-ic-ember { stroke:#ff8a3d; }",
  "html:not(.green) .cal-ic-holy { stroke:#ef5f52; } html:not(.green) .cal-ic-feast { stroke:#ffd469; }",
  ".cal-diff { position:absolute; top:8px; right:3px; width:5px; height:5px; border-radius:50%; background:var(--gold); }",
  ".cal-key { display:flex; flex-wrap:wrap; gap:6px 14px; font-size:.85rem; color:var(--dim); }",
  ".cal-key span { display:inline-flex; align-items:center; gap:5px; }",
  ".cal-key .cal-diff { position:static; }",
  "#cal summary { cursor:pointer; color:var(--gold); padding:6px 0; }",
  "#cal .card { margin-top:12px; } #cal .cal-cols .card { margin-top:0; }",
  "#cal details { margin-top:14px; font-size:.9rem; } #cal details ul { padding-left:1.2em; } #cal details li { margin:5px 0; }",
  "#calendar { margin:0 0 14px; }",
  ".cal-coming { margin-top:8px; }",
  "#calendar button.cal-soon { display:grid; grid-template-columns:6.2em minmax(0,1fr); gap:8px; align-items:baseline; width:100%; margin:0; padding:7px 0; text-align:left; text-transform:none; letter-spacing:normal; font-weight:normal; font-size:.9rem; color:var(--text); background:transparent; border:0; border-bottom:1px solid var(--line); clip-path:none; }",
  "#calendar button.cal-soon:hover { background:transparent; color:var(--g); }",
  ".cal-what { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }",
  "#calendar button, #calendar input { margin:0; min-width:0; }",
  "#calendar .cal-strip { display:flex; align-items:stretch; gap:12px; width:100%; padding:10px 12px; text-align:left; text-transform:none; letter-spacing:normal; font-weight:normal; color:var(--text); clip-path:none; background:transparent; border:1px solid var(--line); }",
  "#calendar .cal-strip:hover { background:transparent; color:var(--text); border-color:var(--gold); }",
  "html.green #calendar .cal-strip:hover { background:transparent; color:var(--text); }",
  ".cal-bar { flex:0 0 6px; display:flex; flex-direction:column; }",
  ".cal-bar i { flex:1; }",
  ".cal-main { flex:1; min-width:0; overflow-wrap:anywhere; }",
  ".cal-main > span { display:block; }",
  ".cal-main b { color:var(--g); }",
  ".cal-small { font-size:.85rem; color:var(--dim); }",
  ".cal-more { align-self:center; font-size:.85rem; color:var(--gold); text-decoration:underline; }",
  ".cal-tag { display:inline-block; font-size:.75rem; line-height:1.3; color:var(--gold); border:1px solid var(--line); padding:0 5px; margin-right:7px; white-space:nowrap; }",
  ".cal-priest { margin:6px 0 0; font-size:.85rem; color:var(--dim); }",
  ".cal-date { color:var(--red); font-size:1.15rem; font-weight:bold; margin:16px 0 0; }",
  ".cal-cols { display:grid; gap:14px; }",
  "#calendar .card { margin-top:12px; }",
  ".cal-cols .card { margin-top:0 !important; }",
  ".cal-cols { margin-top:12px; }",
  "@media (min-width:720px) { .cal-cols { grid-template-columns:1fr 1fr; } }",
  ".cal-row { padding:9px 0; border-top:1px solid var(--line); }",
  ".cal-row:first-child { border-top:0; padding-top:0; }",
  ".cal-row:last-child { padding-bottom:0; }",
  ".cal-label { font-size:.8rem; color:var(--dim); }",
  ".cal-row p { margin:2px 0; }",
  ".cal-row p + p { margin-top:6px; }",
  ".cal-feast { font-size:1.1rem; color:var(--g); font-weight:bold; }",
  ".cal-dot { display:inline-block; width:13px; height:13px; margin-right:7px; vertical-align:-1px; border:1px solid var(--dim); box-sizing:border-box; }",
  ".cal-W { background:#f7f2e4; } .cal-R { background:#c0433b; } .cal-G { background:#3f9a62; } .cal-V { background:#8d62c4; } .cal-B { background:#000; box-shadow:inset 0 0 0 1px #77737c; } .cal-P { background:#e79ab5; }",
  "html.green .cal-dot { display:none; } html.green .cal-bar i { background:var(--g); box-shadow:none; }",
  "#calendar details { margin-top:14px; font-size:.9rem; }",
  "#calendar summary { cursor:pointer; color:var(--gold); padding:6px 0; }",
  "#calendar details ul { padding-left:1.2em; margin:6px 0; } #calendar details li { margin:5px 0; }"
].join("\n");
document.head.appendChild(css);

function make(parent, tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function longDate(n) { var p = parts(n); return DAYNAMES[dow(n)] + ", " + MONTHS[p.m - 1] + " " + p.d + ", " + p.y; }
function today() {
  var q = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(location.search), t = new Date();      // same preview address as the banner
  return q ? num(+q[1], +q[2], +q[3]) : num(t.getFullYear(), t.getMonth() + 1, t.getDate());
}

// What to print for one day under one set of rubrics
function sheet(n, old) {
  var x = day(n, old), w = x.win, f = x.fast, s = { id: w.id };
  s.feast = w.name;
  s.rank = w.label;
  s.color = [w.colorAlt || w.color, w.colorNote || COLORS[w.color]];
  s.coms = x.coms.map(function (c) { return c.name + (c.low ? " (low Mass only)" : c.office ? " (in the Divine Office, not at Mass)" : ""); });
  var fast = f.text;
  if (x.ember) fast = "Ember day. " + (fast || "");
  if (f.us) fast += ". In the U.S.: " + f.us;
  s.fast = [fast || "No fast or abstinence"].concat(f.note ? [f.note] : []);
  s.short = (x.ember ? "Ember day, " : "") + (f.text && !/^None/.test(f.text) ? f.text.toLowerCase() : "no fast");
  s.mass = [["", x.mass]];
  x.options.forEach(function (o) { s.mass.push([o.why, o.m]); });
  s.how = [];
  if (w.plain && !w.quiet) s.how.push("An ordinary weekday repeats the Mass of the Sunday before it.");
  else if (w.kind === "greatferia" && x.week.label.indexOf("Advent") > 0 && !w.ember) s.how.push("Advent weekdays repeat the Mass of the Sunday before them.");
  var said = x.coms.filter(function (c) { return !c.office; });
  if (said.length) s.how.push("After the day's Collect, Secret and Postcommunion, add those of the commemoration" + (said.length > 1 ? "s, in the order shown." : "."));
  if (x.last) s.how.push("Last Gospel: instead of St. John's, read the Gospel of this commemoration: " + x.last.replace(/^.*\(the (\d+\w+ Sunday after Epiphany), resumed\)$/, "$1").replace(/^.* \(the last.*$/, "24th and Last Sunday after Pentecost").replace(/ \((the|with|kept).*\)$/, "").replace(/^the /, "") + ".");
  s.notes = x.notes;
  s.week = x.week.label;
  return s;
}
function lines(box, key, s) {
  if (key === "feast") make(box, "p", "cal-feast", s.feast);
  else if (key === "rank") make(box, "p", "", s.rank);
  else if (key === "color") { var p = make(box, "p"); make(p, "span", "cal-dot cal-" + s.color[0]); p.appendChild(document.createTextNode(s.color[1])); }
  else if (key === "mass") {
    s.mass.forEach(function (m) {
      var p = make(box, "p");
      if (m[0]) p.appendChild(document.createTextNode(m[0] + ": "));
      make(p, "b", "", m[1].title);
      p.appendChild(document.createTextNode((m[1].introit ? ", which begins \u201c" + m[1].introit + "\u201d" : "") + "."));
      make(box, "p", "cal-small", "Where to look: " + m[1].where + "." + (m[1].extra ? " " + m[1].extra : ""));
    });
  }
  else (s[key].length ? s[key] : ["None"]).forEach(function (t) { make(box, "p", "", t); });
}
var ROWS = [["feast", "Feast or feria"], ["rank", "Rank"], ["coms", "Commemorations"], ["color", "Vestments"], ["mass", "Mass to use"], ["how", "What to read with it"], ["fast", "Fasting and abstinence"], ["notes", "Notes"]];
function same(a, b, key) { return JSON.stringify(a[key]) === JSON.stringify(b[key]); }

function dayCards(box, n) {
  var a = sheet(n, false), b = sheet(n, true);
  function row(card, title, key, list) {
    var optional = key === "notes" || key === "how";      // left out when there is nothing to say
    if (optional && !list.some(function (l) { return l[1][key].length; })) return;
    var r = make(card, "div", "cal-row");
    make(r, "div", "cal-label", title);
    list.forEach(function (l) {
      if (key === "notes" && !l[1].notes.length) return;
      if (l[0]) make(r, "p").appendChild(make(null, "span", "cal-tag", l[0]));
      lines(r, key, l[1]);
    });
  }
  var differ = ROWS.filter(function (r) { return !same(a, b, r[0]); });
  if (a.id === b.id && a.feast === b.feast) {
    var card = make(box, "div", "card");
    ROWS.forEach(function (r) { row(card, r[1], r[0], same(a, b, r[0]) ? [["", a]] : [["1955", a], ["Pre-1955", b]]); });
    if (!differ.length) make(card, "p", "cal-small", "The 1955 and pre-1955 calendars agree today.");
  } else {
    var cols = make(box, "div", "cal-cols");
    [["1955", a], ["Pre-1955", b]].forEach(function (v) {
      var c = make(cols, "div", "card");
      make(c, "div", "cal-row").appendChild(make(null, "span", "cal-tag", v[0]));
      ROWS.forEach(function (r) { row(c, r[1], r[0], [["", v[1]]]); });
    });
  }
}

function start() {
  var box = document.getElementById("calendar");
  if (!box) return;
  var now = today(), shown = now, built = null;
  var strip = make(box, "button", "cal-strip"); strip.type = "button";
  var coming = make(box, "div", "cal-coming");
  make(box, "p", "cal-priest", "Confirm fasting days with your priest.");
  strip.addEventListener("click", function () { shown = now; location.hash = "cal"; });

  function drawStrip() {
    var a = sheet(now, false), b = sheet(now, true), one = a.feast === b.feast;
    strip.textContent = "";
    var bar = make(strip, "span", "cal-bar"); make(bar, "i", "cal-" + a.color[0]); if (a.color[0] !== b.color[0]) make(bar, "i", "cal-" + b.color[0]);
    var main = make(strip, "span", "cal-main");
    make(main, "span", "cal-small", "Today, " + longDate(now).replace(/, \d+$/, ""));
    (one ? [["", a]] : [["1955", a], ["Pre-1955", b]]).forEach(function (v) {
      var l = make(main, "span"); if (v[0]) make(l, "span", "cal-tag", v[0]); make(l, "b", "", v[1].feast);
    });
    var c = a.color[1] === b.color[1] ? a.color[1] : a.color[1] + " (1955), " + b.color[1].toLowerCase() + " (pre-1955)";
    var f = a.short === b.short ? a.short : a.short + " (1955), " + b.short + " (pre-1955)";
    make(main, "span", "cal-small", c + ". " + f.charAt(0).toUpperCase() + f.slice(1) + ".");
    make(strip, "span", "cal-more", "Open");
  }

  // ---------- What's coming up ----------
  // Holy days of obligation in the United States, apart from Sundays
  function obliged(n) {
    var p = parts(n), md = p.m * 100 + p.d;
    return !!({ 101: 1, 815: 1, 1101: 1, 1208: 1, 1225: 1 }[md] || n - easter(p.y) === 39);
  }
  function short(n) { var p = parts(n); return MONTHS[p.m - 1].slice(0, 3) + " " + p.d; }
  function next(test) { for (var n = now + 1; n < now + 400; n++) if (test(n)) return n; return null; }
  function drawComing() {
    coming.textContent = "";
    if (!box.hasAttribute("data-coming")) return;        // only on pages that ask for the list
    // One line each: what, when, and the feast. Tapping opens that day.
    function row(label, n, v, dot, tag) {
      var b = make(coming, "button", "cal-soon"); b.type = "button";
      b.setAttribute("aria-label", label + ", " + longDate(n) + ": " + v.feast + (dot ? ", " + v.color[1] : "") + (tag ? ", " + tag : ""));
      make(b, "span", "cal-small", label);
      var line = make(b, "span", "cal-what");
      if (dot) make(line, "i", "cal-dot cal-" + v.color[0]);
      line.appendChild(document.createTextNode(short(n) + " \u00b7 " + (tag ? tag + ": " : "") + v.feast.replace(/ \(.*\)$/, "")));
      b.addEventListener("click", function () { shown = n; location.hash = "cal"; });
    }
    function both(label, a, b, dot) {
      var x = sheet(a, false), y = sheet(b, true);
      if (a === b && x.feast === y.feast && (!dot || x.color[0] === y.color[0])) row(label, a, x, dot);
      else { row(label, a, x, dot, "1955"); row(label, b, y, dot, "Pre-1955"); }
    }
    var sunday = now + 7 - dow(now);
    both("Sunday", sunday, sunday, true);
    both("Next fast", next(function (n) { return day(n, false).fast.fast; }), next(function (n) { return day(n, true).fast.fast; }));
    var holy = next(obliged);
    row("Holy day", holy, sheet(holy, false));
  }

  // ---------- The full calendar page ----------
  var ICONS = {
    meat: ["No meat", "M1 8C4 3 9 3 12 8C9 13 4 13 1 8M12 8L15 4.5V11.5L12 8M4.5 7h.1"],
    fast: ["Fast day", "M4 1v4a2.500 2.500 0 0 0 5 0V1M6.500 1v14M12.500 15V1c-2 1.500-2.500 5-2 8h2"],
    ember: ["Ember day", "M8 1C9 5 13 6 12.500 10.500C12 16 4 16 3.500 10.500C3.300 8 5 6.500 5.500 5C6 7 7 7.500 8 8C9 6 8.500 3 8 1"],
    holy: ["Holy day of obligation", "M8 1v14M3.500 5.500h9"],
    feast: ["Major feast", "M8 1.500L10 6L15 6.500L11.200 9.800L12.300 14.700L8 12.100L3.700 14.700L4.800 9.800L1 6.500L6 6Z"]
  };
  function icon(parent, key) {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 16 16"); svg.setAttribute("class", "cal-ic cal-ic-" + key); svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", ICONS[key][1]); svg.appendChild(path); parent.appendChild(svg);
  }
  function marks(n, old) {
    var x = day(n, old), p = parts(n), md = p.m * 100 + p.d, out = [];
    var holy = { 101: 1, 815: 1, 1101: 1, 1208: 1, 1225: 1 }[md] || n - easter(p.y) === 39;
    if (holy) out.push("holy");
    else if (/^Double of the (1st|2nd)/.test(x.win.label)) out.push("feast");
    if (x.ember) out.push("ember");
    if (x.fast.fast) out.push("fast");
    if (x.fast.abstain) out.push("meat");
    return out;
  }

  var version = "new";
  try { if (localStorage.getItem("calver") === "old") version = "old"; } catch (e) {}

  function build(page) {
    var ui = {};
    make(page, "p").appendChild(make(null, "a", "", "\u2039 Back to the map")).href = "#";
    ui.title = make(page, "h1", "cal-month");
    var nav = make(page, "div", "cal-nav");
    function button(text, label, act) { var b = make(nav, "button", "", text); b.type = "button"; b.setAttribute("aria-label", label); b.addEventListener("click", act); return b; }
    function month(step) { var p = parts(shown), m = p.m - 1 + step, y = p.y + Math.floor(m / 12); m = ((m % 12) + 12) % 12 + 1; go(num(y, m, 1)); }
    button("\u2039", "Previous month", function () { month(-1); });
    button("Today", "Go to today", function () { now = today(); drawStrip(); drawComing(); go(now); }).className = "cal-today";
    button("\u203a", "Next month", function () { month(1); });
    ui.pick = make(nav, "input"); ui.pick.type = "date"; ui.pick.min = "1583-01-01"; ui.pick.max = "9999-12-31"; ui.pick.setAttribute("aria-label", "Go to a date");
    ui.pick.addEventListener("change", function () { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(ui.pick.value); if (m && +m[1] >= 1583) go(num(+m[1], +m[2], +m[3])); });

    var pickVersion = make(page, "div", "cal-versions");
    ui.versions = [["new", "1955"], ["old", "Pre-1955"]].map(function (v) {
      var b = make(pickVersion, "button", "", v[1]); b.type = "button";
      b.addEventListener("click", function () { version = v[0]; try { localStorage.setItem("calver", version); } catch (e) {} go(shown); });
      return [v[0], b];
    });
    ui.grid = make(page, "div", "cal-grid");

    var key = make(page, "p", "cal-key");
    Object.keys(ICONS).forEach(function (k) { var item = make(key, "span"); icon(item, k); item.appendChild(document.createTextNode(ICONS[k][0])); });
    var item = make(key, "span"); make(item, "i", "cal-diff"); item.appendChild(document.createTextNode("1955 and pre-1955 differ"));
    make(page, "p", "cal-priest", "The colored line is the vestment color. Tap a day for everything about it. Confirm fasting days with your priest.");

    ui.day = make(page, "div"); ui.day.setAttribute("aria-live", "polite");
    var about = make(page, "details"); make(about, "summary", "", "How this is worked out, and sources");
    make(about, "p", "", "Every date is calculated from the rules for the year you choose. \u201c1955\u201d is the calendar as simplified by Pius XII, with his restored Holy Week. \u201cPre-1955\u201d is the calendar just before that. Fasting rules under \u201c1955\u201d include the changes made up to 1957.");
    var ul = make(about, "ul"); DOUBTS.forEach(function (t) { make(ul, "li", "", t); });
    make(about, "p", "", "Sources:");
    ul = make(about, "ul"); SOURCES.forEach(function (s) { var a = make(make(ul, "li"), "a", "", s[0]); a.href = s[1]; a.target = "_blank"; a.rel = "noopener"; });
    return ui;
  }

  function go(n) {
    var p = parts(n);
    if (p.y < 1583 || p.y > 9999 || !built) return;
    shown = n;
    var old = version === "old", first = num(p.y, p.m, 1), length = num(p.m === 12 ? p.y + 1 : p.y, p.m % 12 + 1, 1) - first;
    built.title.textContent = MONTHS[p.m - 1] + " " + p.y;
    built.pick.value = iso(n);
    built.versions.forEach(function (v) { v[1].setAttribute("aria-pressed", String(v[0] === version)); });
    var grid = built.grid; grid.textContent = "";
    ["S", "M", "T", "W", "T", "F", "S"].forEach(function (d) { make(grid, "div", "cal-head", d); });
    for (var i = 0; i < dow(first); i++) make(grid, "div");
    for (var d = 0; d < length; d++) (function (m) {
      var a = sheet(m, old), other = sheet(m, !old), list = marks(m, old);
      var cell = make(grid, "button", "cal-cell" + (m === now ? " cal-now" : "") + (m === shown ? " cal-picked" : "")); cell.type = "button";
      cell.setAttribute("aria-label", longDate(m) + ": " + a.feast + list.map(function (k) { return ", " + ICONS[k][0]; }).join(""));
      cell.setAttribute("aria-pressed", String(m === shown));
      make(cell, "i", "cal-line cal-" + a.color[0]);
      make(cell, "span", "cal-num", String(parts(m).d));
      if (a.feast !== other.feast || a.short !== other.short || a.color[0] !== other.color[0]) make(cell, "i", "cal-diff");
      var icons = make(cell, "span", "cal-icons"); list.forEach(function (k) { icon(icons, k); });
      cell.addEventListener("click", function () { go(m); built.day.scrollIntoView({ behavior: "smooth", block: "start" }); });
    })(first + d);
    built.day.textContent = "";
    make(built.day, "p", "cal-date", longDate(n) + (n === now ? " (today)" : ""));
    make(built.day, "p", "muted", day(n, old).week.label);
    dayCards(built.day, n);
  }

  function open() {
    var page = document.getElementById("cal");
    if (!page || location.hash !== "#cal") return;
    if (!built) built = build(page);
    go(shown);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", open);
  document.addEventListener("DOMContentLoaded", open);
  // If the page stays open past midnight, move on to the new day
  document.addEventListener("visibilitychange", function () {
    var t = today(); if (document.hidden || t === now) return;
    var follow = shown === now; now = t; drawStrip(); drawComing(); if (follow) shown = now; if (built) go(shown);
  });
  drawStrip();
  drawComing();
}
start();

})(typeof window !== "undefined" ? window : null);
